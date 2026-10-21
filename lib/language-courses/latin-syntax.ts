import type { CourseLesson } from './types'

function read(chapter: number): string {
  return `/word/read?book=John&chapter=${chapter}&translation=VUL`
}

function theWordWasGod(): CourseLesson {
  return {
    slug: 'syn-the-word-was-god',
    title: 'The Word was God',
    aim: 'Hear Deus and Verbum as two nominatives after erat.',
    practices: ['Both nouns are nominative', 'erat takes a predicate nominative'],
    passage: { reference: 'John 1:1', href: read(1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Two nominatives',
        body: 'erat, was, links two nominatives. Deus tells what the Word was. Verbum is the subject the clause has already named. Neither noun is an object. Allen and Greenough call the second nominative after sum a predicate nominative.',
      },
    ],
    steps: [
      {
        title: 'The clause',
        body: 'Say the third clause of John 1:1. The ending of Deus is the subject form. Verbum is neuter, and its subject form looks like the object form. erat still needs a subject, and the line has already made Verbum that subject.',
        lines: [
          { form: 'et Deus erat Verbum', sound: 'et DEH-oos EH-rat VER-boom', gloss: 'and the Word was God', note: 'Both nominative.', href: '/lexicon/L0001' },
        ],
      },
      {
        title: 'Not an object',
        body: 'Deum would be the object form, the form apud takes earlier in the verse. This clause does not say that. Deus stays nominative.',
        lines: [
          { form: 'Deus', sound: 'DEH-oos', gloss: 'God', note: 'Nominative. Predicate.', href: '/lexicon/L0020' },
          { form: 'Deum', sound: 'DEH-oom', gloss: 'God', note: 'Accusative. The form after apud, not the form in this clause.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case are Deus and Verbum in et Deus erat Verbum?', answer: 'Both nominative. Deus is the predicate nominative. Verbum is the subject.' },
      { prompt: 'Why is the form Deus, and not Deum?', answer: 'Deum is the object form, the form apud takes. This clause uses the nominative Deus.' },
    ],
  }
}

function sentFromGod(): CourseLesson {
  return {
    slug: 'syn-sent-from-god',
    title: 'Sent from God',
    aim: 'Hear a Deo as the ablative of the personal agent.',
    practices: ['a takes the ablative', 'Deo is not the subject'],
    passage: { reference: 'John 1:6', href: read(1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'By God',
        body: 'missus is a participle: sent. A person who sends, after a passive, stands in the ablative with a or ab. Deo is that ablative. homo is the nominative, the one who was sent. Fuit is the main verb.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the verse. homo is the subject. a Deo tells who sent him.',
        lines: [
          { form: 'Fuit homo missus a Deo, cui nomen erat Joannes.', sound: 'FOO-eet HOH-moh MEES-soos ah DEH-oh, kwee NOH-men EH-rat yoh-AHN-nes', gloss: 'There was a man sent from God, whose name was John.', note: 'Deo is ablative after a.', href: '/lexicon/L0037' },
        ],
      },
      {
        title: 'The ending',
        body: 'Deus would be the subject form. Deo is the from-form, the ablative. The agent of a passive participle takes that form.',
        lines: [
          { form: 'a Deo', sound: 'ah DEH-oh', gloss: 'from God', note: 'Ablative of the personal agent.', href: '/lexicon/L0020' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is Deo, and why?', answer: 'Ablative. a marks the personal agent of missus, sent.' },
      { prompt: 'Which word is the subject of Fuit?', answer: 'homo. Deo is not the subject.' },
    ],
  }
}

function heGaveThem(): CourseLesson {
  return {
    slug: 'syn-he-gave-them',
    title: 'He gave them power',
    aim: 'Hear eis as the dative of the person who receives.',
    practices: ['dedit eis, he gave to them', 'eis is not the object given'],
    passage: { reference: 'John 1:12', href: read(1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'To them',
        body: 'dedit, he gave, takes a dative for the receiver and an accusative for the thing given. eis is the dative: to them. potestatem is the accusative: power, the thing given. The receiver is not the object.',
      },
    ],
    steps: [
      {
        title: 'The gift',
        body: 'Say the clause. Keep eis with the receiver, and potestatem with the thing.',
        lines: [
          { form: 'dedit eis potestatem filios Dei fieri', sound: 'DEH-deet EH-ees poh-tehs-TAH-tem FEE-lee-ohs DEH-ee FEE-eh-ree', gloss: 'he gave them power to become children of God', note: 'eis is dative. potestatem is accusative.', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'The ending of the receiver',
        body: 'eis is the to-form of the pronoun. It does not name the power. The power is potestatem, ending in -em.',
        lines: [
          { form: 'eis', sound: 'EH-ees', gloss: 'to them', note: 'Dative. The receivers.' },
          { form: 'potestatem', sound: 'poh-tehs-TAH-tem', gloss: 'power', note: 'Accusative. The thing given.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is eis, and what does it tell?', answer: 'Dative. It tells who received the power: to them.' },
      { prompt: 'Which word is the thing given?', answer: 'potestatem. It is accusative. eis is the receiver, not the gift.' },
    ],
  }
}

function theWordBecameFlesh(): CourseLesson {
  return {
    slug: 'syn-the-word-became-flesh',
    title: 'The Word was made flesh',
    aim: 'Hear factum agree with Verbum, not with caro.',
    practices: ['factum is neuter with Verbum', 'caro does not set the ending'],
    passage: { reference: 'John 1:14', href: read(1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The participle follows the subject',
        body: 'factum est is was made. The participle agrees with the subject, Verbum, which is neuter, so the form is factum. caro, flesh, is feminine. If caro were the subject, the participle would be facta. caro is the predicate noun. It tells what the Word was made. It does not set the ending of factum.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the clause. Then look at the ending of the participle.',
        lines: [
          { form: 'Et Verbum caro factum est', sound: 'et VER-boom KAH-roh FAHK-toom est', gloss: 'And the Word was made flesh', note: 'factum agrees with Verbum.', href: '/lexicon/L0001' },
        ],
      },
      {
        title: 'Why not facta',
        body: 'caro is feminine, and a feminine subject would take facta. The subject is Verbum. The neuter participle is factum.',
        lines: [
          { form: 'factum', sound: 'FAHK-toom', gloss: 'made', note: 'Neuter singular, with Verbum.' },
          { form: 'caro', sound: 'KAH-roh', gloss: 'flesh', note: 'Feminine predicate. It does not set factum.', href: '/lexicon/L0002' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is the participle factum, and not facta?', answer: 'It agrees with Verbum, which is neuter. caro is feminine, but caro is the predicate, not the subject.' },
      { prompt: 'What does caro do in the clause?', answer: 'It tells what the Word was made. It is the predicate noun.' },
    ],
  }
}

function fullOfGrace(): CourseLesson {
  return {
    slug: 'syn-full-of-grace',
    title: 'Full of grace and truth',
    aim: 'Hear the genitive after plenum.',
    practices: ['plenum takes the genitive', 'gratiæ and veritatis name what fills'],
    passage: { reference: 'John 1:14', href: read(1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Full of',
        body: 'plenum means full. The thing one is full of stands in the genitive. gratiæ and veritatis are that genitive: of grace and of truth. Lewis and Short record plenus with the genitive. The genitive is not the subject.',
      },
    ],
    steps: [
      {
        title: 'The phrase',
        body: 'Say the phrase as the Clementine line has it. æ in gratiæ is eh, and the ti is ts.',
        lines: [
          { form: 'plenum gratiæ et veritatis', sound: 'PLEH-noom GRAH-tsee-eh et veh-ree-TAH-tees', gloss: 'full of grace and truth', note: 'gratiæ and veritatis are genitive.', href: '/lexicon/L0003' },
        ],
      },
      {
        title: 'The endings',
        body: 'gratia would be the subject form. gratiæ is the of-form. veritas would be the subject form. veritatis is the of-form. Both hang on plenum.',
        lines: [
          { form: 'gratiæ', sound: 'GRAH-tsee-eh', gloss: 'of grace', note: 'Genitive. æ is eh. ti before a vowel is ts.', href: '/lexicon/L0003' },
          { form: 'veritatis', sound: 'veh-ree-TAH-tees', gloss: 'of truth', note: 'Genitive.', href: '/lexicon/L0018' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case are gratiæ and veritatis, and why?', answer: 'Genitive. plenum, full, takes the genitive of the thing that fills.' },
      { prompt: 'How do you say gratiæ?', answer: 'GRAH-tsee-eh. æ is eh, and ti before a vowel is ts.' },
    ],
  }
}

function whoIsInTheBosom(): CourseLesson {
  return {
    slug: 'syn-who-is-in-the-bosom',
    title: 'Who is in the bosom of the Father',
    aim: 'Keep est inside qui from becoming the main verb.',
    practices: ['qui est is inside the relative', 'enarravit carries the sentence'],
    passage: { reference: 'John 1:18', href: read(1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The relative does not take the sentence',
        body: 'qui est in sinu Patris tells which Son: the one who is in the bosom of the Father. est sits inside that relative. The main verb is enarravit, he has told. ipse picks the subject up again for that verb.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the clause from unigenitus to the end. Find the two finite verbs, then keep only one as the main verb.',
        lines: [
          { form: 'unigenitus Filius, qui est in sinu Patris, ipse enarravit', sound: 'oo-nee-JEH-nee-toos FEE-lee-oos, kwee est in SEE-noo PAH-trees, EEP-seh eh-nahr-RAH-veet', gloss: 'the only-begotten Son, who is in the bosom of the Father, he has told', note: 'g before e is j. est is inside qui.', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'Which verb carries it',
        body: 'enarravit is the verb of the announcement. The qui clause only identifies the Son.',
        lines: [
          { form: 'qui est in sinu Patris', sound: 'kwee est in SEE-noo PAH-trees', gloss: 'who is in the bosom of the Father', note: 'Inside the relative. Not the main verb.' },
          { form: 'ipse enarravit', sound: 'EEP-seh eh-nahr-RAH-veet', gloss: 'he has told', note: 'The main verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb?', answer: 'enarravit. He has told.' },
      { prompt: 'Where does est sit?', answer: 'Inside the relative qui. It tells who the Son is. It is not the main verb.' },
    ],
  }
}

function whoTakesAwaySin(): CourseLesson {
  return {
    slug: 'syn-who-takes-away-sin',
    title: 'Who takes away the sin of the world',
    aim: 'Hear peccatum as the accusative object of tollit.',
    practices: ['tollit needs an object', 'The neuter ending can hide the case'],
    passage: { reference: 'John 1:29', href: read(1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The object',
        body: 'tollit means takes away. It needs an object. peccatum is that object, so it is accusative. The noun is neuter, and the subject form and the object form look the same. The verb shows the job. mundi is a different case, the genitive: of the world. It does not take the place of the object.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the cry. ecce is t-ch, because cc comes before e.',
        lines: [
          { form: 'Ecce agnus Dei, ecce qui tollit peccatum mundi.', sound: 'EHT-cheh AH-nyoos DEH-ee, EHT-cheh kwee TOL-leet pehk-KAH-toom MOON-dee', gloss: 'Behold the Lamb of God, behold him who takes away the sin of the world.', note: 'peccatum is the object of tollit. gn is ny.', href: '/lexicon/L0023' },
        ],
      },
      {
        title: 'Two cases',
        body: 'peccatum receives the action of tollit. mundi only tells whose sin.',
        lines: [
          { form: 'peccatum', sound: 'pehk-KAH-toom', gloss: 'sin', note: 'Accusative object. Neuter, so the ending matches the subject form.', href: '/lexicon/L0023' },
          { form: 'mundi', sound: 'MOON-dee', gloss: 'of the world', note: 'Genitive. Not the object.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is peccatum, and how do you know?', answer: 'Accusative. tollit needs an object. The neuter ending -um can also be nominative, so the verb decides.' },
      { prompt: 'What case is mundi?', answer: 'Genitive. Of the world. It is not the object of tollit.' },
    ],
  }
}

function comeAndSee(): CourseLesson {
  return {
    slug: 'syn-come-and-see',
    title: 'Come and see',
    aim: 'Hear Veni and vide as imperatives.',
    practices: ['Both verbs are commands', 'The imperative is the mood of the order'],
    passage: { reference: 'John 1:46', href: read(1) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The mood of a command',
        body: 'Veni and vide are imperatives, second person singular: come, see. They do not state a fact. They give an order. The mood is imperative. A statement about coming would use a different form, such as venit, he comes.',
      },
    ],
    steps: [
      {
        title: 'The order',
        body: 'Say the two words Philip speaks. Each one is a command.',
        lines: [
          { form: 'Veni et vide.', sound: 'VEH-nee et VEE-deh', gloss: 'Come and see.', note: 'Both imperative.' },
        ],
      },
      {
        title: 'Not a statement',
        body: 'venit would report that someone comes. vide would not be the form of a story about seeing. These two forms address Nathanael and tell him what to do.',
        lines: [
          { form: 'Veni', sound: 'VEH-nee', gloss: 'come', note: 'Imperative. A command.' },
          { form: 'vide', sound: 'VEE-deh', gloss: 'see', note: 'Imperative. A command.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood are Veni and vide?', answer: 'Imperative. They are commands: come, and see.' },
      { prompt: 'What would venit be instead?', answer: 'A statement: he comes. It is not the form in this line.' },
    ],
  }
}

function whereItWasFrom(): CourseLesson {
  return {
    slug: 'syn-where-it-was-from',
    title: 'He did not know where it was from',
    aim: 'Hear esset as a subjunctive inside an indirect question.',
    practices: ['unde esset is the indirect question', 'vocat is the main verb'],
    passage: { reference: 'John 2:9', href: read(2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The question sits inside the verb of knowing',
        body: 'sciebat means he knew. unde esset, where it was from, is the question he could not answer. A question inside another verb takes the subjunctive, so the form is esset, not erat. vocat, he calls, is the main verb of the sentence. esset is not.',
      },
    ],
    steps: [
      {
        title: 'The question',
        body: 'Say the clause. sc before i is sh. esset is subjunctive.',
        lines: [
          { form: 'et non sciebat unde esset', sound: 'et non shee-EH-baht OON-deh EHS-set', gloss: 'and he did not know where it was from', note: 'esset is subjunctive, inside the indirect question.' },
        ],
      },
      {
        title: 'The main verb',
        body: 'The sentence moves on. The steward calls the bridegroom. That verb is vocat, indicative.',
        lines: [
          { form: 'vocat sponsum architriclinus', sound: 'VOH-kaht SPOHN-soom ahr-kee-tree-KLEE-noos', gloss: 'the steward calls the bridegroom', note: 'vocat is the main verb. ch in architriclinus is k.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is the verb esset, and not erat?', answer: 'unde esset is an indirect question after sciebat. The verb inside that question is subjunctive.' },
      { prompt: 'Which verb is the main verb of the sentence?', answer: 'vocat. He calls. esset sits inside unde.' },
    ],
  }
}

function inThreeDays(): CourseLesson {
  return {
    slug: 'syn-in-three-days',
    title: 'In three days',
    aim: 'Hear tribus diebus as an ablative of time within which.',
    practices: ['in with the ablative for time within', 'diebus is not the object of excitabo'],
    passage: { reference: 'John 2:19', href: read(2) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Within three days',
        body: 'in with the ablative can mark the time within which something happens. tribus and diebus are both ablative: in three days. illud is the object of excitabo, I will raise. The days are not that object.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the reply. The c in excitabo comes before i, so it is ch.',
        lines: [
          { form: 'Solvite templum hoc, et in tribus diebus excitabo illud.', sound: 'SOHL-vee-teh TEM-ploom hok, et in TREE-boos dee-EH-boos eks-chee-TAH-boh EEL-lood', gloss: 'Destroy this temple, and in three days I will raise it.', note: 'tribus diebus is ablative. c before i is ch.' },
        ],
      },
      {
        title: 'Time, not the object',
        body: 'illud, it, is the thing he will raise. The three days only place that act in time.',
        lines: [
          { form: 'in tribus diebus', sound: 'in TREE-boos dee-EH-boos', gloss: 'in three days', note: 'Ablative of time within which.' },
          { form: 'illud', sound: 'EEL-lood', gloss: 'it', note: 'Accusative. The object of excitabo.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is diebus, and what does the phrase tell?', answer: 'Ablative. in tribus diebus tells the time within which he will raise it.' },
      { prompt: 'What is the object of excitabo?', answer: 'illud. The temple he will raise. The days are not the object.' },
    ],
  }
}

function weKnowThat(): CourseLesson {
  return {
    slug: 'syn-we-know-that',
    title: 'We know that you have come from God',
    aim: 'Keep venisti inside quia from becoming the main verb.',
    practices: ['scimus is the main verb', 'quia introduces the content'],
    passage: { reference: 'John 3:2', href: read(3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The content of knowing',
        body: 'scimus means we know. quia introduces what is known: that you have come from God. venisti sits inside that quia. It is perfect indicative, a content clause, not a purpose. The Vulgate often uses quia this way. scimus carries the sentence.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the claim. sc before i is sh. g before i in magister is j.',
        lines: [
          { form: 'scimus quia a Deo venisti magister', sound: 'SHEE-moos KWEE-ah ah DEH-oh veh-NEES-tee mah-JEE-ster', gloss: 'we know that you have come from God, a teacher', note: 'venisti is inside quia.', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'Which verb is main',
        body: 'The sentence is about what they know. venisti only fills in the content.',
        lines: [
          { form: 'scimus', sound: 'SHEE-moos', gloss: 'we know', note: 'The main verb.' },
          { form: 'venisti', sound: 'veh-NEES-tee', gloss: 'you have come', note: 'Inside quia. Not the main verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb?', answer: 'scimus. We know.' },
      { prompt: 'What does the quia clause do?', answer: 'It gives the content of the knowing: that you have come from God. venisti is not the main verb.' },
    ],
  }
}

function unlessOneIsBorn(): CourseLesson {
  return {
    slug: 'syn-unless-one-is-born',
    title: 'Unless one has been born',
    aim: 'Hear fuerit as a future perfect in the condition.',
    practices: ['fuerit is future perfect', 'potest is present'],
    passage: { reference: 'John 3:5', href: read(3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Complete before the entering',
        body: 'fuerit is the future perfect of sum with the participle renatus: shall have been born. The birth is complete before the person can enter. potest is present: he cannot. The future perfect in the nisi clause and the present in the main clause belong together. The form fuerit is also the shape of a perfect subjunctive. Here the condition looks forward, so it is future perfect.',
      },
    ],
    steps: [
      {
        title: 'The condition',
        body: 'Say the sentence from nisi.',
        lines: [
          { form: 'nisi quis renatus fuerit ex aqua, et Spiritu Sancto, non potest introire in regnum Dei.', sound: 'NEE-see kwees reh-NAH-toos FOO-eh-reet eks AH-kwah, et SPEE-ree-too SAHNK-toh, non POH-test in-troh-EE-reh in REH-nyoom DEH-ee', gloss: 'unless one has been born of water and the Holy Spirit, he cannot enter the kingdom of God.', note: 'fuerit is future perfect. gn is ny.', href: '/lexicon/L0015' },
        ],
      },
      {
        title: 'The two times',
        body: 'fuerit puts the birth first. potest states the present impossibility.',
        lines: [
          { form: 'renatus fuerit', sound: 'reh-NAH-toos FOO-eh-reet', gloss: 'has been born', note: 'Future perfect.' },
          { form: 'non potest', sound: 'non POH-test', gloss: 'he cannot', note: 'Present. The main verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is fuerit in this condition?', answer: 'Future perfect. Unless one shall have been born. The birth is complete before the entering.' },
      { prompt: 'What tense is potest?', answer: 'Present. He cannot.' },
    ],
  }
}

function whatIsBorn(): CourseLesson {
  return {
    slug: 'syn-what-is-born',
    title: 'What is born of the flesh',
    aim: 'Keep natum est inside quod from becoming the main verb.',
    practices: ['Quod natum est is the subject clause', 'caro est carries the sentence'],
    passage: { reference: 'John 3:6', href: read(3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The quod clause is the subject',
        body: 'Quod natum est ex carne means that which has been born of the flesh. natum est sits inside quod. The main verb is the est of caro est: it is flesh. caro is a predicate nominative. There are two forms of est in the line. Only the second one carries the sentence.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the first half. Then mark which est is inside quod.',
        lines: [
          { form: 'Quod natum est ex carne, caro est', sound: 'kwod NAH-toom est eks KAR-neh, KAH-roh est', gloss: 'What is born of the flesh is flesh', note: 'The second est is the main verb.', href: '/lexicon/L0002' },
        ],
      },
      {
        title: 'The same shape again',
        body: 'The next clause repeats the pattern with the Spirit. The verb inside quod is still not the main verb.',
        lines: [
          { form: 'quod natum est ex spiritu, spiritus est', sound: 'kwod NAH-toom est eks SPEE-ree-too, SPEE-ree-toos est', gloss: 'what is born of the Spirit is spirit', note: 'spiritus est is the main clause.', href: '/lexicon/L0015' },
        ],
      },
    ],
    checks: [
      { prompt: 'In Quod natum est ex carne, caro est, which est is the main verb?', answer: 'The est of caro est. What is born of the flesh is flesh.' },
      { prompt: 'Where does natum est sit?', answer: 'Inside quod. It names the thing that is flesh. It is not the main verb.' },
    ],
  }
}

function godSoLoved(): CourseLesson {
  return {
    slug: 'syn-god-so-loved',
    title: 'God so loved',
    aim: 'Hear daret inside a result clause, not as the main verb.',
    practices: ['sic ... ut marks result', 'dilexit is the main verb'],
    passage: { reference: 'John 3:16', href: read(3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'So loved that he gave',
        body: 'sic ... ut with the subjunctive is result: so loved that he gave. dilexit is perfect indicative, the main verb. daret is imperfect subjunctive inside the ut. A result tells what the love came to. It is not a content clause reporting a fact with the indicative, and daret is not the main verb. The g in unigenitum comes before e, so it is j.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the clause through daret. Keep enim. It belongs in the line.',
        lines: [
          { form: 'Sic enim Deus dilexit mundum, ut Filium suum unigenitum daret', sound: 'seek EH-neem DEH-oos dee-LEK-seet MOON-doom, oot FEE-lee-oom SOO-oom oo-nee-JEH-nee-toom DAH-ret', gloss: 'For God so loved the world, that he gave his only-begotten Son', note: 'daret is subjunctive, inside the result.', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'The two verbs',
        body: 'dilexit states the love. daret states the result of that love.',
        lines: [
          { form: 'dilexit', sound: 'dee-LEK-seet', gloss: 'loved', note: 'Perfect indicative. The main verb.' },
          { form: 'daret', sound: 'DAH-ret', gloss: 'he gave', note: 'Imperfect subjunctive. Inside ut.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of ut clause is ut Filium suum unigenitum daret?', answer: 'Result. sic ... ut: so loved that he gave. daret is subjunctive.' },
      { prompt: 'Which verb is the main verb?', answer: 'dilexit. God loved. daret is inside the result.' },
    ],
  }
}

function notSentToJudge(): CourseLesson {
  return {
    slug: 'syn-not-sent-to-judge',
    title: 'Not sent to judge the world',
    aim: 'Hear ut judicet as purpose, not as the content of misit.',
    practices: ['misit is the main verb', 'ut judicet tells the purpose'],
    passage: { reference: 'John 3:17', href: read(3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'In order to judge',
        body: 'misit means he sent. That is the main verb, perfect indicative. ut judicet tells the purpose: in order to judge. A purpose clause uses the subjunctive. It does not report the content of a statement the way quia does. The c in judicet comes before e, so it is ch. sed ut salvetur is a second purpose, the one the sending does have.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the verse. Keep enim.',
        lines: [
          { form: 'Non enim misit Deus Filium suum in mundum, ut judicet mundum, sed ut salvetur mundus per ipsum.', sound: 'non EH-neem MEE-seet DEH-oos FEE-lee-oom SOO-oom in MOON-doom, oot YOO-dee-chet MOON-doom, sed oot sahl-VEH-toor MOON-doos per EEP-soom', gloss: 'For God did not send his Son into the world to judge the world, but that the world might be saved through him.', note: 'judicet and salvetur are inside ut.', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'Purpose, not content',
        body: 'The sending is a fact, misit. The ut clauses tell why, and why not. They do not tell what God said.',
        lines: [
          { form: 'misit', sound: 'MEE-seet', gloss: 'he sent', note: 'Perfect indicative. The main verb.' },
          { form: 'ut judicet', sound: 'oot YOO-dee-chet', gloss: 'in order to judge', note: 'Purpose. Subjunctive. c before e is ch.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is ut judicet the content of what God sent, or the purpose?', answer: 'The purpose. In order to judge. It is not a content clause.' },
      { prompt: 'Which verb is the main verb, and what mood is judicet?', answer: 'misit is the main verb. judicet is present subjunctive, inside the purpose ut.' },
    ],
  }
}

function unbelievingTowardTheSon(): CourseLesson {
  return {
    slug: 'syn-unbelieving-toward-the-son',
    title: 'Unbelieving toward the Son',
    aim: 'Hear Filio as a dative with incredulus.',
    practices: ['incredulus takes the dative', 'Filio is not the subject'],
    passage: { reference: 'John 3:36', href: read(3) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Toward the Son',
        body: 'incredulus means unbelieving. An adjective of attitude can take a dative for the person the attitude is toward. Filio is that dative: toward the Son. The subject of est is the qui clause, the one who is unbelieving. Filio is not the subject. The ending -o is the dative singular.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the middle clause of the verse. The first clause uses in Filium, the accusative after in. This clause uses the dative Filio with the adjective.',
        lines: [
          { form: 'qui autem incredulus est Filio, non videbit vitam', sound: 'kwee OW-tem in-KREH-doo-loos est FEE-lee-oh, non vee-DEH-beet VEE-tahm', gloss: 'but he who is unbelieving toward the Son will not see life', note: 'Filio is dative.', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'The ending',
        body: 'Filius would be the subject form. Filio is the to-form. The adjective needs that form.',
        lines: [
          { form: 'Filio', sound: 'FEE-lee-oh', gloss: 'toward the Son', note: 'Dative with incredulus.', href: '/lexicon/L0032' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is Filio after incredulus?', answer: 'Dative. Unbelieving toward the Son. The adjective takes the dative.' },
      { prompt: 'Is Filio the subject?', answer: 'No. The subject is the one who is unbelieving, the qui clause. Filio names the person the unbelief is toward.' },
    ],
  }
}

function ifYouKnew(): CourseLesson {
  return {
    slug: 'syn-if-you-knew',
    title: 'If you knew the gift of God',
    aim: 'Hear the subjunctive in a condition contrary to fact.',
    practices: ['scires is imperfect subjunctive', 'petisses and dedisset are pluperfect subjunctive'],
    passage: { reference: 'John 4:10', href: read(4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'It is not what happened',
        body: 'The woman did not know, did not ask, and was not given the water. A condition contrary to fact uses the subjunctive. scires is imperfect subjunctive: if you knew. petisses and dedisset are pluperfect subjunctive: you would have asked, and he would have given. The mood marks the unreality. sc before i is sh.',
      },
    ],
    steps: [
      {
        title: 'The condition',
        body: 'Say the two halves. The first looks at a present not true. The second looks at a past that did not happen.',
        lines: [
          { form: 'Si scires donum Dei', sound: 'see SHEE-rehs DOH-noom DEH-ee', gloss: 'If you knew the gift of God', note: 'Imperfect subjunctive. sc before i is sh.', href: '/lexicon/L0020' },
          { form: 'tu forsitan petisses ab eo, et dedisset tibi aquam vivam.', sound: 'too FOR-see-tahn peh-TEES-sehs ahb EH-oh, et deh-DEES-set TEE-bee AH-kwahm VEE-vahm', gloss: 'you perhaps would have asked him, and he would have given you living water.', note: 'Pluperfect subjunctive.' },
        ],
      },
      {
        title: 'The mood',
        body: 'A fact would use the indicative, such as scis or petisti. These forms refuse that. The knowing and the asking did not take place.',
        lines: [
          { form: 'scires', sound: 'SHEE-rehs', gloss: 'you knew', note: 'Imperfect subjunctive.' },
          { form: 'petisses', sound: 'peh-TEES-sehs', gloss: 'you would have asked', note: 'Pluperfect subjunctive.' },
          { form: 'dedisset', sound: 'deh-DEES-set', gloss: 'he would have given', note: 'Pluperfect subjunctive.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood are scires, petisses, and dedisset, and why?', answer: 'Subjunctive. The condition is contrary to fact. She did not know, and she did not ask.' },
      { prompt: 'Which of those verbs are pluperfect?', answer: 'petisses and dedisset. scires is imperfect subjunctive.' },
    ],
  }
}

function theWaterIWillGive(): CourseLesson {
  return {
    slug: 'syn-the-water-i-will-give',
    title: 'The water that I will give',
    aim: 'Keep dabo inside quam from becoming the main verb.',
    practices: ['quam dabo is inside the relative', 'fiet is the main verb'],
    passage: { reference: 'John 4:14', href: read(4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The relative identifies the water',
        body: 'quam ego dabo tells which water: the water that I will give. dabo sits inside the relative. The main verb is fiet, it will become. A verb inside a relative is not the main verb. aquæ is genitive after fons, a separate case from the relative.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the clause. æ in aquæ and in æternam is eh.',
        lines: [
          { form: 'sed aqua quam ego dabo ei, fiet in eo fons aquæ salientis in vitam æternam.', sound: 'sed AH-kwah kwahm EH-goh DAH-boh EH-ee, FEE-et in EH-oh fohns AH-kweh sah-lee-EN-tees in VEE-tahm eh-TER-nahm', gloss: 'but the water that I will give him will become in him a fountain of water springing up into eternal life.', note: 'dabo is inside quam. æ is eh.' },
        ],
      },
      {
        title: 'The main verb',
        body: 'fiet carries the promise. The relative only points to the water.',
        lines: [
          { form: 'quam ego dabo', sound: 'kwahm EH-goh DAH-boh', gloss: 'which I will give', note: 'Inside the relative.' },
          { form: 'fiet', sound: 'FEE-et', gloss: 'it will become', note: 'The main verb. Future.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb?', answer: 'fiet. It will become.' },
      { prompt: 'Where does dabo sit?', answer: 'Inside the relative quam. It tells which water. It is not the main verb.' },
    ],
  }
}

function suchAsWorshipHim(): CourseLesson {
  return {
    slug: 'syn-such-as-worship-him',
    title: 'Such as worship him',
    aim: 'Hear adorent as a subjunctive of characteristic inside qui.',
    practices: ['tales ... qui adorent', 'quærit is the main verb'],
    passage: { reference: 'John 4:23', href: read(4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The kind of person',
        body: 'tales means such people. The relative that follows, qui adorent, tells the kind: people such as worship him. That relative of characteristic takes the subjunctive, so the form is adorent, not adorant. quærit, he seeks, is the main verb. æ in quærit is eh.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the sentence. The Father is the subject of quærit.',
        lines: [
          { form: 'Nam et Pater tales quærit, qui adorent eum.', sound: 'nahm et PAH-ter TAH-lehs KWEH-reet, kwee ah-DOH-rent EH-oom', gloss: 'For the Father also seeks such as worship him.', note: 'adorent is subjunctive. æ is eh.', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Not the main verb',
        body: 'adorant would be a plain statement, they worship. adorent describes the kind of worshiper the Father seeks.',
        lines: [
          { form: 'quærit', sound: 'KWEH-reet', gloss: 'he seeks', note: 'The main verb.' },
          { form: 'qui adorent', sound: 'kwee ah-DOH-rent', gloss: 'who worship', note: 'Subjunctive of characteristic. Inside qui.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is the verb adorent, and not adorant?', answer: 'It is a relative of characteristic after tales. Such as worship him. The mood is subjunctive.' },
      { prompt: 'Which verb is the main verb?', answer: 'quærit. The Father seeks. adorent is inside qui.' },
    ],
  }
}

function inSpiritAndTruth(): CourseLesson {
  return {
    slug: 'syn-in-spirit-and-truth',
    title: 'In spirit and truth',
    aim: 'Hear spiritu and veritate as ablatives after in.',
    practices: ['in with the ablative', 'The phrase is not the object of oportet'],
    passage: { reference: 'John 4:24', href: read(4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Where the worship happens',
        body: 'in with the ablative marks the sphere where something is done. spiritu and veritate are ablative: in spirit and in truth. oportet, it is necessary, is the main verb, and adorare is its infinitive. The ablative phrase tells the manner of the worship. It is not a direct object.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the second clause.',
        lines: [
          { form: 'et eos qui adorant eum, in spiritu et veritate oportet adorare.', sound: 'et EH-ohs kwee ah-DOH-rahnt EH-oom, in SPEE-ree-too et veh-ree-TAH-teh oh-POR-tet ah-doh-RAH-reh', gloss: 'and those who worship him must worship in spirit and truth.', note: 'spiritu and veritate are ablative.', href: '/lexicon/L0015' },
        ],
      },
      {
        title: 'The endings',
        body: 'spiritus would be the subject form. spiritu is the in-form. veritas would be the subject form. veritate is the in-form.',
        lines: [
          { form: 'in spiritu', sound: 'in SPEE-ree-too', gloss: 'in spirit', note: 'Ablative.', href: '/lexicon/L0015' },
          { form: 'et veritate', sound: 'et veh-ree-TAH-teh', gloss: 'and truth', note: 'Ablative.', href: '/lexicon/L0018' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case are spiritu and veritate?', answer: 'Ablative. in marks the sphere: in spirit and in truth.' },
      { prompt: 'What is the main verb of the clause?', answer: 'oportet. It is necessary. adorare is the infinitive with it.' },
    ],
  }
}

function myFoodIs(): CourseLesson {
  return {
    slug: 'syn-my-food-is',
    title: 'My food is to do his will',
    aim: 'Tell a content ut from a purpose ut.',
    practices: ['ut faciam tells what the food is', 'ut perficiam tells the purpose'],
    passage: { reference: 'John 4:34', href: read(4) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Two uses of ut',
        body: 'est is the main verb: my food is. The first ut, ut faciam, is a content clause. It tells what the food is: that I do the will of him who sent me. The second ut, ut perficiam, is purpose: in order that I may complete his work. Both verbs are subjunctive. Neither one is the main verb. c before i is ch in cibus, faciam, and perficiam.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the whole reply. Keep both ut clauses.',
        lines: [
          { form: 'Meus cibus est ut faciam voluntatem ejus qui misit me, ut perficiam opus ejus.', sound: 'MEH-oos CHEE-boos est oot FAH-chee-ahm voh-loon-TAH-tem EH-yoos kwee MEE-seet meh, oot per-FEE-chee-ahm OH-poos EH-yoos', gloss: 'My food is to do the will of him who sent me, so that I may finish his work.', note: 'c before i is ch. The first ut is content. The second is purpose.' },
        ],
      },
      {
        title: 'Content, then purpose',
        body: 'faciam fills in the noun cibus. perficiam tells why that doing goes on.',
        lines: [
          { form: 'ut faciam', sound: 'oot FAH-chee-ahm', gloss: 'that I do', note: 'Content of est. Not the main verb.' },
          { form: 'ut perficiam', sound: 'oot per-FEE-chee-ahm', gloss: 'so that I may finish', note: 'Purpose. Not the main verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the difference between the two ut clauses?', answer: 'ut faciam is content: it tells what the food is. ut perficiam is purpose: in order to finish his work.' },
      { prompt: 'Which verb is the main verb?', answer: 'est. My food is. faciam and perficiam are both inside ut.' },
      { prompt: 'How do you say faciam?', answer: 'FAH-chee-ahm. c before i is ch.' },
    ],
  }
}

function doNotMarvel(): CourseLesson {
  return {
    slug: 'syn-do-not-marvel',
    title: 'Do not marvel',
    aim: 'Hear nolite with an infinitive as the prohibition.',
    practices: ['nolite is the imperative', 'mirari is not a second finite verb'],
    passage: { reference: 'John 5:28', href: read(5) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The way Latin says do not',
        body: 'nolite is the imperative of nolo: be unwilling, do not. The act that is forbidden stands in the infinitive, mirari, to marvel. mirari is not a finite verb and not the main verb. nolite carries the command. The quia clause that follows gives the reason, and its verbs are a different construction.',
      },
    ],
    steps: [
      {
        title: 'The command',
        body: 'Say the opening. hoc is the thing they are not to marvel at.',
        lines: [
          { form: 'Nolite mirari hoc', sound: 'noh-LEE-teh mee-RAH-ree hok', gloss: 'Do not marvel at this', note: 'nolite is imperative. mirari is infinitive.' },
        ],
      },
      {
        title: 'The infinitive',
        body: 'A finite verb such as miramini would be you marvel, a statement or a different command. Here the act stays an infinitive under nolite.',
        lines: [
          { form: 'Nolite', sound: 'noh-LEE-teh', gloss: 'do not', note: 'Imperative. The main verb.' },
          { form: 'mirari', sound: 'mee-RAH-ree', gloss: 'to marvel', note: 'Infinitive. Not a finite main verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is nolite, and what form is mirari?', answer: 'nolite is imperative. mirari is infinitive. Together they mean do not marvel.' },
      { prompt: 'Is mirari the main verb?', answer: 'No. It is the infinitive of the act forbidden. nolite carries the command.' },
    ],
  }
}

function willNotHunger(): CourseLesson {
  return {
    slug: 'syn-will-not-hunger',
    title: 'He will not hunger',
    aim: 'Hear esuriet and sitiet as futures, with the stressed i keeping t.',
    practices: ['The promises are future', 'A stressed i before a vowel keeps t'],
    passage: { reference: 'John 6:35', href: read(6) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The tense of the promise',
        body: 'venit and credit are present: the one who comes, the one who believes. esuriet and sitiet are future: he will not hunger, he will not thirst. In both futures the i is the stressed vowel, so the t stays t. It does not become ts. gratia is the other pattern, because there the i is unstressed.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the saying. Keep autem. vitæ has æ as eh.',
        lines: [
          { form: 'Ego sum panis vitæ: qui venit ad me, non esuriet, et qui credit in me, non sitiet umquam.', sound: 'EH-goh soom PAH-nees VEE-teh: kwee VEH-neet ahd meh, non eh-soo-REE-et, et kwee KREH-deet in meh, non see-TEE-et OOM-kwahm', gloss: 'I am the bread of life: he who comes to me will not hunger, and he who believes in me will never thirst.', note: 'esuriet and sitiet are future. The stressed i keeps t.' },
        ],
      },
      {
        title: 'Present, then future',
        body: 'The relative verbs are present. The promises look ahead.',
        lines: [
          { form: 'venit', sound: 'VEH-neet', gloss: 'comes', note: 'Present. Inside qui.' },
          { form: 'esuriet', sound: 'eh-soo-REE-et', gloss: 'will hunger', note: 'Future. Stressed i keeps t.' },
          { form: 'sitiet', sound: 'see-TEE-et', gloss: 'will thirst', note: 'Future. Stressed i keeps t.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense are esuriet and sitiet?', answer: 'Future. He will not hunger, and he will not thirst.' },
      { prompt: 'Why do esuriet and sitiet keep t, while gratia uses ts?', answer: 'In esuriet and sitiet the i is stressed, so the t stays t: eh-soo-REE-et, see-TEE-et. In gratia the i is unstressed, so ti before a vowel is ts.' },
    ],
  }
}

function notMyOwnWill(): CourseLesson {
  return {
    slug: 'syn-not-my-own-will',
    title: 'Not to do my own will',
    aim: 'Hear faciam inside a negative purpose.',
    practices: ['non ut faciam is purpose', 'descendi carries the quia clause'],
    passage: { reference: 'John 6:38', href: read(6) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Not in order that',
        body: 'descendi means I came down. It is the verb of the quia clause. non ut faciam is purpose: not in order that I might do my own will. faciam is present subjunctive inside that ut. The line does not repeat ut after sed. It continues the object: sed voluntatem ejus qui misit me, but the will of him who sent me. sc before e in descendi is sh. cælo has a soft c, because æ follows.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the verse. Do not add a second ut after sed. The Clementine line does not have one.',
        lines: [
          { form: 'quia descendi de cælo, non ut faciam voluntatem meam, sed voluntatem ejus qui misit me.', sound: 'KWEE-ah deh-SHEN-dee deh CHEH-loh, non oot FAH-chee-ahm voh-loon-TAH-tem MEH-ahm, sed voh-loon-TAH-tem EH-yoos kwee MEE-seet meh', gloss: 'because I came down from heaven, not to do my own will, but the will of him who sent me.', note: 'faciam is inside ut. sc before e is sh. c before æ is ch.' },
        ],
      },
      {
        title: 'The purpose',
        body: 'descendi tells the coming. faciam tells the purpose he refuses.',
        lines: [
          { form: 'descendi', sound: 'deh-SHEN-dee', gloss: 'I came down', note: 'The verb of the quia clause.' },
          { form: 'non ut faciam', sound: 'non oot FAH-chee-ahm', gloss: 'not in order that I might do', note: 'Negative purpose. c before i is ch.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is non ut faciam?', answer: 'A negative purpose. Not in order that I might do my own will. faciam is subjunctive.' },
      { prompt: 'Does the line put ut after sed?', answer: 'No. It continues with voluntatem ejus qui misit me.' },
    ],
  }
}

function unlessYouEat(): CourseLesson {
  return {
    slug: 'syn-unless-you-eat',
    title: 'Unless you eat',
    aim: 'Hear a future perfect in the condition and a future in the main clause.',
    practices: ['manducaveritis and biberitis are future perfect', 'habebitis is future'],
    passage: { reference: 'John 6:54 (English 6:53)', href: read(6) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Once the eating is complete',
        body: 'manducaveritis and biberitis are future perfect: unless you shall have eaten, and shall have drunk. habebitis is future: you will not have life. The condition is finished before the result. sanguinem keeps a hard g, because u follows, not e or i.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the condition and its result. Keep ergo in the opening if you say the whole verse. The syntax sits from nisi on.',
        lines: [
          { form: 'nisi manducaveritis carnem Filii hominis, et biberitis ejus sanguinem, non habebitis vitam in vobis.', sound: 'NEE-see mahn-doo-kah-VEH-ree-tees KAR-nem FEE-lee-ee HOH-mee-nees, et bee-BEH-ree-tees EH-yoos SAHN-gwee-nem, non hah-BEH-bee-tees VEE-tahm in VOH-bees', gloss: 'unless you eat the flesh of the Son of Man, and drink his blood, you will not have life in you.', note: 'The two conditions are future perfect. habebitis is future.', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'The times',
        body: 'The eating and the drinking are complete acts in the future. The having looks on from there.',
        lines: [
          { form: 'manducaveritis', sound: 'mahn-doo-kah-VEH-ree-tees', gloss: 'you shall have eaten', note: 'Future perfect.' },
          { form: 'biberitis', sound: 'bee-BEH-ree-tees', gloss: 'you shall have drunk', note: 'Future perfect.' },
          { form: 'habebitis', sound: 'hah-BEH-bee-tees', gloss: 'you will have', note: 'Future. The main verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense are manducaveritis and biberitis?', answer: 'Future perfect. Unless you shall have eaten and shall have drunk.' },
      { prompt: 'What tense is habebitis?', answer: 'Future. You will not have life.' },
      { prompt: 'How do you say sanguinem?', answer: 'SAHN-gwee-nem. The g stays hard before u.' },
    ],
  }
}

function spiritAndLife(): CourseLesson {
  return {
    slug: 'syn-spirit-and-life',
    title: 'Spirit and life',
    aim: 'Hear sunt agree with verba, not with the predicate nouns.',
    practices: ['sunt is plural with verba', 'spiritus and vita do not set the number'],
    passage: { reference: 'John 6:64 (English 6:63)', href: read(6) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The verb follows the subject',
        body: 'verba is neuter plural, the words. sunt agrees with it: they are. spiritus and vita are predicate nouns, singular in form, and they tell what the words are. They do not turn the verb into a singular est. The relative quæ locutus sum only identifies the words. locutus sum sits inside quæ.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the last clause. quæ is eh.',
        lines: [
          { form: 'verba quæ ego locutus sum vobis, spiritus et vita sunt.', sound: 'VER-bah kweh EH-goh loh-KOO-toos soom VOH-bees, SPEE-ree-toos et VEE-tah soont', gloss: 'the words which I have spoken to you are spirit and life.', note: 'sunt agrees with verba. æ is eh.', href: '/lexicon/L0015' },
        ],
      },
      {
        title: 'Number',
        body: 'One predicate noun might tempt a singular verb. The subject is plural, so the verb stays plural.',
        lines: [
          { form: 'verba', sound: 'VER-bah', gloss: 'words', note: 'Neuter plural. The subject.', href: '/lexicon/L0001' },
          { form: 'sunt', sound: 'soont', gloss: 'are', note: 'Plural, with verba.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is the verb sunt, and not est?', answer: 'It agrees with verba, which is plural. spiritus and vita are the predicate. They do not set the number.' },
      { prompt: 'Where does locutus sum sit?', answer: 'Inside the relative quæ. It tells which words. sunt is the main verb.' },
    ],
  }
}

function letHimCome(): CourseLesson {
  return {
    slug: 'syn-let-him-come',
    title: 'Let him come to me',
    aim: 'Hear veniat and bibat as jussive subjunctives.',
    practices: ['The invitation is subjunctive', 'sitit stays indicative in the if-clause'],
    passage: { reference: 'John 7:37', href: read(7) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Let him',
        body: 'sitit is present indicative: if anyone thirsts. That is a condition of fact. veniat and bibat are present subjunctive, used as a jussive: let him come, and let him drink. The mood of the invitation is not the indicative venit. There is no ut in the line. The subjunctive itself carries the command.',
      },
    ],
    steps: [
      {
        title: 'The cry',
        body: 'Say the invitation. sitit is two syllables, present, not the future sitiet.',
        lines: [
          { form: 'Si quis sitit, veniat ad me et bibat.', sound: 'see kwees SEE-teet, VEH-nee-aht ahd meh et BEE-baht', gloss: 'If anyone thirsts, let him come to me and drink.', note: 'veniat and bibat are jussive subjunctive.' },
        ],
      },
      {
        title: 'Two moods',
        body: 'The if-clause states the case. The two subjunctives give the command.',
        lines: [
          { form: 'sitit', sound: 'SEE-teet', gloss: 'thirsts', note: 'Present indicative. Not the future sitiet.' },
          { form: 'veniat', sound: 'VEH-nee-aht', gloss: 'let him come', note: 'Jussive subjunctive.' },
          { form: 'bibat', sound: 'BEE-baht', gloss: 'let him drink', note: 'Jussive subjunctive.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood are veniat and bibat?', answer: 'Present subjunctive, used as a jussive: let him come, and let him drink.' },
      { prompt: 'What mood is sitit?', answer: 'Indicative. If anyone thirsts. It is the condition, not the command.' },
    ],
  }
}

function thoseWhoWouldReceive(): CourseLesson {
  return {
    slug: 'syn-those-who-would-receive',
    title: 'Those who were to receive',
    aim: 'Hear accepturi agree with credentes.',
    practices: ['The participle takes the case of its noun', 'quem is the object, not the subject'],
    passage: { reference: 'John 7:39', href: read(7) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'About to receive',
        body: 'accepturi is the future participle, nominative plural masculine: about to receive. It agrees with credentes, the believers, who are the subject of erant. quem is accusative, the Spirit whom they were about to receive. The participle does not agree with quem. cc before e is t-ch.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the clause about the Spirit. Keep autem.',
        lines: [
          { form: 'Hoc autem dixit de Spiritu, quem accepturi erant credentes in eum', sound: 'hok OW-tem DEEK-seet deh SPEE-ree-too, kwem aht-chep-TOO-ree EH-rahnt kreh-DEN-tehs in EH-oom', gloss: 'Now this he said of the Spirit, whom those who believed in him were to receive', note: 'accepturi agrees with credentes. cc before e is t-ch.', href: '/lexicon/L0015' },
        ],
      },
      {
        title: 'The agreement',
        body: 'credentes is the subject. The participle takes that gender, number, and case. quem has already done its own job, as the object.',
        lines: [
          { form: 'accepturi', sound: 'aht-chep-TOO-ree', gloss: 'about to receive', note: 'Nominative plural masculine, with credentes.' },
          { form: 'credentes', sound: 'kreh-DEN-tehs', gloss: 'those who believed', note: 'The subject of erant.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does accepturi agree with?', answer: 'credentes. Nominative plural masculine: the believers who were about to receive.' },
      { prompt: 'What case is quem?', answer: 'Accusative. The Spirit whom they were to receive. The participle does not agree with quem.' },
      { prompt: 'How do you say accepturi?', answer: 'aht-chep-TOO-ree. cc before e is t-ch.' },
    ],
  }
}

function youWillDie(): CourseLesson {
  return {
    slug: 'syn-you-will-die',
    title: 'I said that you will die',
    aim: 'Keep moriemini inside quia from becoming the main verb.',
    practices: ['Dixi is the main verb', 'quia gives the content of what he said'],
    passage: { reference: 'John 8:24', href: read(8) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The content of the saying',
        body: 'Dixi means I said. quia introduces what was said: that you will die in your sins. moriemini is future, and it sits inside that quia. It is not the main verb. This quia is content, the way the Vulgate renders a report, not a purpose clause.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the clause. Keep ergo. The future moriemini stresses the e, on the pattern of morietur.',
        lines: [
          { form: 'Dixi ergo vobis quia moriemini in peccatis vestris', sound: 'DEEK-see ER-goh VOH-bees KWEE-ah moh-ree-EH-mee-nee in pehk-KAH-tees VEHS-trees', gloss: 'I said therefore to you that you will die in your sins', note: 'moriemini is inside quia.', href: '/lexicon/L0023' },
        ],
      },
      {
        title: 'The two verbs',
        body: 'Dixi carries the sentence. The future only fills in what was said.',
        lines: [
          { form: 'Dixi', sound: 'DEEK-see', gloss: 'I said', note: 'Perfect. The main verb.' },
          { form: 'moriemini', sound: 'moh-ree-EH-mee-nee', gloss: 'you will die', note: 'Future, inside quia.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb?', answer: 'Dixi. I said.' },
      { prompt: 'What does the quia clause do, and what tense is moriemini?', answer: 'It gives the content of what he said. moriemini is future: you will die. It is not the main verb.' },
    ],
  }
}

function whenYouHaveLifted(): CourseLesson {
  return {
    slug: 'syn-when-you-have-lifted',
    title: 'When you have lifted up the Son of Man',
    aim: 'Hear a future perfect inside cum, and a future as the main verb.',
    practices: ['exaltaveritis is future perfect', 'cognoscetis is the main verb'],
    passage: { reference: 'John 8:28', href: read(8) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Complete, then you will know',
        body: 'exaltaveritis is future perfect: when you shall have lifted up. The lifting is complete before the knowing. cognoscetis is future, and it is the main verb: then you will know. The verb inside cum is not the main verb. sc before e in cognoscetis is sh, and gn is ny.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the clause through ego sum. The quia that follows is the content of the knowing. The new point is the time of the two verbs.',
        lines: [
          { form: 'Cum exaltaveritis Filium hominis, tunc cognoscetis quia ego sum', sound: 'koom eks-ahl-tah-VEH-ree-tees FEE-lee-oom HOH-mee-nees, toonk koh-nyoh-SHEH-tees KWEE-ah EH-goh soom', gloss: 'When you have lifted up the Son of Man, then you will know that I am', note: 'exaltaveritis is future perfect. cognoscetis is future.', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'The times',
        body: 'The cum clause finishes first. The main clause looks on from that finished act.',
        lines: [
          { form: 'exaltaveritis', sound: 'eks-ahl-tah-VEH-ree-tees', gloss: 'you shall have lifted up', note: 'Future perfect. Inside cum.' },
          { form: 'cognoscetis', sound: 'koh-nyoh-SHEH-tees', gloss: 'you will know', note: 'Future. The main verb. gn is ny. sc before e is sh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is exaltaveritis, and where does it sit?', answer: 'Future perfect, inside cum. When you shall have lifted him up. It is not the main verb.' },
      { prompt: 'What tense is cognoscetis?', answer: 'Future. Then you will know. It is the main verb.' },
    ],
  }
}

function aSlaveOfSin(): CourseLesson {
  return {
    slug: 'syn-a-slave-of-sin',
    title: 'A slave of sin',
    aim: 'Hear peccati as a possessive genitive.',
    practices: ['servus est peccati', 'The genitive is not the subject'],
    passage: { reference: 'John 8:34', href: read(8) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Of sin',
        body: 'servus is the predicate nominative: he is a slave. peccati is genitive: of sin. The genitive tells whose slave he is. Allen and Greenough treat this as a possessive genitive. est is the main verb of the clause. facit sits inside qui and is not that main verb.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the clause. c before i in facit is ch.',
        lines: [
          { form: 'quia omnis qui facit peccatum, servus est peccati.', sound: 'KWEE-ah OM-nees kwee FAH-cheet pehk-KAH-toom, SER-voos est pehk-KAH-tee', gloss: 'that everyone who commits sin is a slave of sin.', note: 'peccati is genitive. c before i is ch.', href: '/lexicon/L0023' },
        ],
      },
      {
        title: 'The of-form',
        body: 'peccatum, in the qui clause, is the object of facit. peccati is a different ending, and it belongs with servus.',
        lines: [
          { form: 'servus', sound: 'SER-voos', gloss: 'a slave', note: 'Nominative. The predicate.' },
          { form: 'peccati', sound: 'pehk-KAH-tee', gloss: 'of sin', note: 'Genitive. Whose slave.', href: '/lexicon/L0023' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is peccati, and what does it tell?', answer: 'Genitive. Of sin. It tells whose slave he is. It is not the subject.' },
      { prompt: 'Which verb is the main verb of servus est peccati?', answer: 'est. facit sits inside qui.' },
    ],
  }
}

function beforeAbrahamWas(): CourseLesson {
  return {
    slug: 'syn-before-abraham-was',
    title: 'Before Abraham was, I am',
    aim: 'Hear ego sum as a present, against the subjunctive fieret.',
    practices: ['sum is present indicative', 'fieret is not the main verb'],
    passage: { reference: 'John 8:58', href: read(8) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'I am',
        body: 'antequam Abraham fieret means before Abraham came to be. fieret is imperfect subjunctive after antequam. It is not the main verb. ego sum is present indicative: I am. The tense stays present. It does not shift into a past to match Abraham.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the saying from antequam.',
        lines: [
          { form: 'antequam Abraham fieret, ego sum.', sound: 'ahn-TEH-kwahm AH-brah-ahm FEE-eh-ret, EH-goh soom', gloss: 'before Abraham came to be, I am.', note: 'sum is present. fieret is subjunctive.' },
        ],
      },
      {
        title: 'The two times',
        body: 'The antequam clause looks to Abraham. The main clause states who Jesus is, in the present.',
        lines: [
          { form: 'fieret', sound: 'FEE-eh-ret', gloss: 'came to be', note: 'Imperfect subjunctive. Inside antequam.' },
          { form: 'ego sum', sound: 'EH-goh soom', gloss: 'I am', note: 'Present indicative. The main verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense and mood is sum?', answer: 'Present indicative. I am.' },
      { prompt: 'Is fieret the main verb?', answer: 'No. It sits inside antequam. The main verb is sum.' },
    ],
  }
}

function thatTheWorksAppear(): CourseLesson {
  return {
    slug: 'syn-that-the-works-appear',
    title: 'That the works of God may be shown',
    aim: 'Hear manifestentur as purpose, not as the main verb.',
    practices: ['peccavit is the main verb', 'ut manifestentur is purpose'],
    passage: { reference: 'John 9:3', href: read(9) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'So that the works may be shown',
        body: 'peccavit means he sinned. That is the main verb, and the sentence denies it of the man and of his parents. ut manifestentur is purpose: so that the works of God may be shown in him. manifestentur is present subjunctive. A purpose is not a content clause, and it is not the main verb.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the reply. Keep both neque clauses, then the ut.',
        lines: [
          { form: 'Neque hic peccavit, neque parentes ejus: sed ut manifestentur opera Dei in illo.', sound: 'NEH-kweh heek pehk-KAH-veet, NEH-kweh pah-REN-tehs EH-yoos: sed oot mah-nee-fehs-TEN-toor OH-peh-rah DEH-ee in EEL-loh', gloss: 'Neither this man sinned, nor his parents: but that the works of God may be shown in him.', note: 'manifestentur is inside ut.', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'Purpose',
        body: 'The denial is the main clause. The ut clause tells the purpose that stands in place of the supposed cause.',
        lines: [
          { form: 'peccavit', sound: 'pehk-KAH-veet', gloss: 'he sinned', note: 'Perfect indicative. The main verb.' },
          { form: 'ut manifestentur', sound: 'oot mah-nee-fehs-TEN-toor', gloss: 'so that they may be shown', note: 'Purpose. Present subjunctive.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is ut manifestentur?', answer: 'A purpose clause. So that the works of God may be shown. The verb is subjunctive.' },
      { prompt: 'Which verb is the main verb?', answer: 'peccavit. He sinned, and the sentence denies it. manifestentur is inside ut.' },
    ],
  }
}

function whichIsTranslatedSent(): CourseLesson {
  return {
    slug: 'syn-which-is-translated-sent',
    title: 'Which is translated Sent',
    aim: 'Keep interpretatur inside quod from becoming the main verb.',
    practices: ['Vade and lava are the commands', 'quod interpretatur is a parenthesis'],
    passage: { reference: 'John 9:7', href: read(9) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'A gloss, not the command',
        body: 'Vade and lava are imperatives: go, wash. They carry the sentence Jesus speaks. quod interpretatur Missus is a parenthesis, a gloss on the name. interpretatur sits inside quod. It is indicative, and it is not the main verb.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the command and the gloss. The parenthesis belongs to the Clementine line.',
        lines: [
          { form: 'Vade, lava in natatoria Siloë (quod interpretatur Missus).', sound: 'VAH-deh, LAH-vah in nah-tah-TOH-ree-ah see-LOH-eh (kwod in-ter-preh-TAH-toor MEES-soos)', gloss: 'Go, wash in the pool of Siloam (which is translated Sent).', note: 'interpretatur is inside quod.' },
        ],
      },
      {
        title: 'The commands',
        body: 'The two imperatives tell the man what to do. The quod clause only explains the name.',
        lines: [
          { form: 'Vade, lava', sound: 'VAH-deh, LAH-vah', gloss: 'Go, wash', note: 'Imperatives. The main verbs.' },
          { form: 'quod interpretatur', sound: 'kwod in-ter-preh-TAH-toor', gloss: 'which is translated', note: 'Inside quod. Not the main verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verbs carry the command?', answer: 'Vade and lava. Go, and wash. They are imperatives.' },
      { prompt: 'Where does interpretatur sit?', answer: 'Inside quod. It glosses the name. It is not the main verb.' },
    ],
  }
}

function theGoodShepherd(): CourseLesson {
  return {
    slug: 'syn-the-good-shepherd',
    title: 'I am the good shepherd',
    aim: 'Hear bonus agree with pastor.',
    practices: ['bonus is masculine nominative with pastor', 'animam is a different case'],
    passage: { reference: 'John 10:11', href: read(10) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The adjective takes the noun',
        body: 'pastor is masculine nominative. bonus agrees with it in gender, number, and case: the good shepherd. The same agreement returns in Bonus pastor. animam is accusative, the object of dat. It does not set the ending of bonus.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say both sentences. The adjective is the same form both times.',
        lines: [
          { form: 'Ego sum pastor bonus. Bonus pastor animam suam dat pro ovibus suis.', sound: 'EH-goh soom PAHS-tor BOH-noos. BOH-noos PAHS-tor AH-nee-mahm SOO-ahm daht proh OH-vee-boos SOO-ees', gloss: 'I am the good shepherd. The good shepherd lays down his life for his sheep.', note: 'bonus agrees with pastor.', href: '/lexicon/L0016' },
        ],
      },
      {
        title: 'A different ending',
        body: 'animam ends in -am because it is the object. bonus does not take that ending. It stays with pastor.',
        lines: [
          { form: 'pastor bonus', sound: 'PAHS-tor BOH-noos', gloss: 'the good shepherd', note: 'Masculine nominative. Agreement.' },
          { form: 'animam', sound: 'AH-nee-mahm', gloss: 'life', note: 'Accusative object of dat.', href: '/lexicon/L0016' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does bonus agree with?', answer: 'pastor. Masculine nominative singular: the good shepherd.' },
      { prompt: 'Why does animam not have the same ending as bonus?', answer: 'animam is the accusative object of dat. bonus agrees with pastor, the subject.' },
    ],
  }
}

function becauseILayItDown(): CourseLesson {
  return {
    slug: 'syn-because-i-lay-it-down',
    title: 'Because I lay it down',
    aim: 'Tell a causal quia from a purpose ut.',
    practices: ['quia pono gives the cause', 'ut sumam gives the purpose'],
    passage: { reference: 'John 10:17', href: read(10) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Cause, then purpose',
        body: 'diligit is the main verb: the Father loves me. quia ego pono gives the cause, and pono is indicative: because I lay down my life. ut iterum sumam gives the purpose, and sumam is subjunctive: so that I may take it again. The quia clause is not a purpose, and the ut clause is not the cause. Neither verb inside them is the main verb.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the verse. g before i in diligit is j.',
        lines: [
          { form: 'Propterea me diligit Pater: quia ego pono animam meam, ut iterum sumam eam.', sound: 'prop-TEH-reh-ah meh DEE-lee-jeet PAH-ter: KWEE-ah EH-goh POH-noh AH-nee-mahm MEH-ahm, oot EE-teh-room SOO-mahm EH-ahm', gloss: 'Therefore the Father loves me: because I lay down my life, so that I may take it again.', note: 'pono is indicative. sumam is subjunctive.', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'The two clauses',
        body: 'quia answers why the Father loves. ut answers to what end the life is laid down.',
        lines: [
          { form: 'quia ego pono', sound: 'KWEE-ah EH-goh POH-noh', gloss: 'because I lay down', note: 'Cause. Indicative.' },
          { form: 'ut iterum sumam', sound: 'oot EE-teh-room SOO-mahm', gloss: 'so that I may take again', note: 'Purpose. Subjunctive.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the difference between the quia clause and the ut clause?', answer: 'quia ego pono is the cause, indicative. ut iterum sumam is the purpose, subjunctive.' },
      { prompt: 'Which verb is the main verb?', answer: 'diligit. The Father loves. pono and sumam are not the main verb.' },
    ],
  }
}

function iAndTheFatherAreOne(): CourseLesson {
  return {
    slug: 'syn-i-and-the-father-are-one',
    title: 'I and the Father are one',
    aim: 'Hear unum stay neuter singular while sumus is plural.',
    practices: ['sumus agrees with the two persons', 'unum is a neuter predicate'],
    passage: { reference: 'John 10:30', href: read(10) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'One thing',
        body: 'Ego et Pater is a compound subject, so the verb is plural: sumus, we are. unum is neuter singular. It does not become unus to match a masculine person. The predicate names one thing, not one male. The verb agrees with the subject. The adjective agrees with the thing predicated.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the sentence. Three words do three jobs.',
        lines: [
          { form: 'Ego et Pater unum sumus.', sound: 'EH-goh et PAH-ter OO-noom SOO-moos', gloss: 'I and the Father are one.', note: 'sumus is plural. unum is neuter singular.', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Two agreements',
        body: 'The persons set the verb. The predicate sets the gender of unum.',
        lines: [
          { form: 'sumus', sound: 'SOO-moos', gloss: 'we are', note: 'Plural, with Ego et Pater.' },
          { form: 'unum', sound: 'OO-noom', gloss: 'one thing', note: 'Neuter singular predicate. Not unus.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is the verb sumus, and not sum?', answer: 'The subject is Ego et Pater, two persons. The verb is plural.' },
      { prompt: 'Why is the predicate unum, and not unus?', answer: 'It is neuter singular: one thing. It does not take the masculine to match Pater.' },
    ],
  }
}

function ifYouHadBeenHere(): CourseLesson {
  return {
    slug: 'syn-if-you-had-been-here',
    title: 'If you had been here',
    aim: 'Hear the pluperfect subjunctive in a past contrary to fact.',
    practices: ['fuisses and fuisset are pluperfect subjunctive', 'The death is treated as not avoided'],
    passage: { reference: 'John 11:21', href: read(11) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'What did not happen',
        body: 'Martha speaks of a past that was otherwise. fuisses is pluperfect subjunctive: if you had been here. fuisset is pluperfect subjunctive: he would not have died. Both are contrary to fact. An indicative such as fuisti would have stated a real presence. The mood refuses that.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say Martha’s sentence. Domine is the vocative, and the new point is the mood of the two verbs.',
        lines: [
          { form: 'Domine, si fuisses hic, frater meus non fuisset mortuus', sound: 'DOH-mee-neh, see foo-EES-sehs heek, FRAH-ter MEH-oos non foo-EES-set MOR-too-oos', gloss: 'Lord, if you had been here, my brother would not have died', note: 'Both verbs are pluperfect subjunctive.', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'The mood',
        body: 'The condition and the conclusion use the same tense of the subjunctive. The past is closed.',
        lines: [
          { form: 'fuisses', sound: 'foo-EES-sehs', gloss: 'you had been', note: 'Pluperfect subjunctive.' },
          { form: 'fuisset', sound: 'foo-EES-set', gloss: 'he would have been', note: 'Pluperfect subjunctive, with mortuus.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood and tense are fuisses and fuisset?', answer: 'Pluperfect subjunctive. The condition is contrary to fact in the past.' },
      { prompt: 'What would an indicative have claimed?', answer: 'A fact: that he was here. The subjunctive says he was not.' },
    ],
  }
}

function evenIfHeDies(): CourseLesson {
  return {
    slug: 'syn-even-if-he-dies',
    title: 'Even if he dies, he will live',
    aim: 'Hear fuerit as future perfect and vivet as future.',
    practices: ['mortuus fuerit looks to a completed death', 'vivet is the main promise'],
    passage: { reference: 'John 11:25', href: read(11) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Shall have died, will live',
        body: 'fuerit with mortuus is future perfect: even if he shall have died. vivet is future: he will live. The death, if it comes, is complete before the living that is promised. credit is present, inside qui, and it is not the main verb of the promise. ti in etiam is ts, because the i is unstressed and stands before a vowel. ti in resurrectio is ts for the same reason.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the saying. The promise is vivet.',
        lines: [
          { form: 'Ego sum resurrectio et vita: qui credit in me, etiam si mortuus fuerit, vivet', sound: 'EH-goh soom reh-soor-REK-tsee-oh et VEE-tah: kwee KREH-deet in meh, EH-tsee-ahm see MOR-too-oos FOO-eh-reet, VEE-vet', gloss: 'I am the resurrection and the life: he who believes in me, even if he dies, will live', note: 'fuerit is future perfect. vivet is future. ti before a vowel is ts.' },
        ],
      },
      {
        title: 'The two futures',
        body: 'One looks back from a future point. The other looks ahead.',
        lines: [
          { form: 'mortuus fuerit', sound: 'MOR-too-oos FOO-eh-reet', gloss: 'he shall have died', note: 'Future perfect. Inside si.' },
          { form: 'vivet', sound: 'VEE-vet', gloss: 'he will live', note: 'Future. The main verb of the promise.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is fuerit here?', answer: 'Future perfect. Even if he shall have died.' },
      { prompt: 'What tense is vivet, and is credit the main verb?', answer: 'vivet is future, and it carries the promise. credit sits inside qui. It is not the main verb.' },
      { prompt: 'How do you say etiam and resurrectio?', answer: 'EH-tsee-ahm and reh-soor-REK-tsee-oh. In both, an unstressed i before a vowel makes ti into ts.' },
    ],
  }
}

function eyesLifted(): CourseLesson {
  return {
    slug: 'syn-eyes-lifted',
    title: 'With eyes lifted',
    aim: 'Hear elevatis oculis as an ablative absolute.',
    practices: ['The participle agrees with oculis in the ablative', 'dixit is the main verb'],
    passage: { reference: 'John 11:41', href: read(11) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'A phrase with its own noun',
        body: 'elevatis sursum oculis is an ablative absolute: the eyes having been lifted up. elevatis agrees with oculis, ablative plural. The phrase has its own noun, and it has no finite verb. dixit is the main verb of the sentence. Keep autem in the line.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the clause. The absolute stands between the subject and the verb.',
        lines: [
          { form: 'Jesus autem, elevatis sursum oculis, dixit', sound: 'YEH-soos OW-tem, eh-leh-VAH-tees SOOR-soom OH-koo-lees, DEEK-seet', gloss: 'And Jesus, having lifted up his eyes, said', note: 'elevatis oculis is ablative absolute.' },
        ],
      },
      {
        title: 'Agreement in the ablative',
        body: 'Both words are ablative plural. The finite verb is outside the phrase.',
        lines: [
          { form: 'elevatis', sound: 'eh-leh-VAH-tees', gloss: 'having been lifted', note: 'Ablative plural, with oculis.' },
          { form: 'oculis', sound: 'OH-koo-lees', gloss: 'eyes', note: 'Ablative plural. The noun of the absolute.' },
          { form: 'dixit', sound: 'DEEK-seet', gloss: 'he said', note: 'The main verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What construction is elevatis sursum oculis?', answer: 'An ablative absolute. The participle elevatis agrees with oculis in the ablative plural.' },
      { prompt: 'What is the main verb?', answer: 'dixit. He said. The absolute has no finite verb.' },
    ],
  }
}

function lazarusComeForth(): CourseLesson {
  return {
    slug: 'syn-lazarus-come-forth',
    title: 'Lazarus, come forth',
    aim: 'Hear Lazare as a vocative.',
    practices: ['Lazare addresses him', 'The vocative is not the subject of veni'],
    passage: { reference: 'John 11:43', href: read(11) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The case of address',
        body: 'Lazare is the vocative of Lazarus. It addresses him. It is not the subject of veni. The subject of an imperative is the person spoken to, you, and it is not written. voce magna tells how he called: with a loud voice. magna has gn, so the sound is ny. c before e in voce is ch.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the verse. The call is the last two words.',
        lines: [
          { form: 'Hæc cum dixisset, voce magna clamavit: Lazare, veni foras.', sound: 'hek koom deek-SEES-set, VOH-cheh MAH-nyah klah-MAH-veet: LAH-dzah-reh, VEH-nee FOH-rahs', gloss: 'When he had said this, he cried with a loud voice: Lazarus, come forth.', note: 'Lazare is vocative. æ is eh. gn is ny. c before e is ch.' },
        ],
      },
      {
        title: 'Address, not subject',
        body: 'The nominative would be Lazarus. The vocative shortens the address to Lazare. veni commands the person addressed.',
        lines: [
          { form: 'Lazare', sound: 'LAH-dzah-reh', gloss: 'Lazarus', note: 'Vocative. The address.' },
          { form: 'veni foras', sound: 'VEH-nee FOH-rahs', gloss: 'come forth', note: 'Imperative. The command.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is Lazare?', answer: 'Vocative. It addresses Lazarus. It is not the written subject of veni.' },
      { prompt: 'How do you say voce magna?', answer: 'VOH-cheh MAH-nyah. c before e is ch, and gn is ny.' },
    ],
  }
}

function sonsOfLight(): CourseLesson {
  return {
    slug: 'syn-sons-of-light',
    title: 'Sons of light',
    aim: 'Hear lucis as a genitive of quality.',
    practices: ['filii lucis names the kind', 'lucis is not the subject'],
    passage: { reference: 'John 12:36', href: read(12) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The kind of sons',
        body: 'filii is nominative plural, the predicate of sitis: that you may be sons. lucis is genitive: of light. A genitive can name the kind, and that is a genitive of quality. Allen and Greenough expect an adjective with this genitive except in a set phrase. The Vulgate uses the single genitive here, as it does for the Hebrew pattern sons of light. c before e or i in lucem and lucis is ch.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the command. The genitive is the last noun before sitis.',
        lines: [
          { form: 'Dum lucem habetis, credite in lucem, ut filii lucis sitis.', sound: 'doom LOO-chem hah-BEH-tees, KREH-dee-teh in LOO-chem, oot FEE-lee-ee LOO-chees SEE-tees', gloss: 'While you have the light, believe in the light, that you may be sons of light.', note: 'lucis is genitive of quality. c before e or i is ch.', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'The of-form',
        body: 'lux would be the subject form. lucis is the of-form. It describes filii. It does not become the subject of sitis.',
        lines: [
          { form: 'filii', sound: 'FEE-lee-ee', gloss: 'sons', note: 'Nominative plural. The predicate of sitis.', href: '/lexicon/L0032' },
          { form: 'lucis', sound: 'LOO-chees', gloss: 'of light', note: 'Genitive of quality. c before i is ch.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is lucis, and what does it tell?', answer: 'Genitive of quality. It names the kind of sons: sons of light. It is not the subject.' },
      { prompt: 'What case is filii?', answer: 'Nominative plural. It is the predicate of sitis: that you may be sons.' },
    ],
  }
}

function greaterThanI(): CourseLesson {
  return {
    slug: 'syn-greater-than-i',
    title: 'The Father is greater than I',
    aim: 'Hear me after major as an ablative of comparison.',
    practices: ['major me means greater than I', 'quam is not in the line'],
    passage: { reference: 'John 14:28', href: read(14) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Than I',
        body: 'major means greater. When the comparison has no quam, the person compared stands in the ablative. me is that ablative: than I. The pronoun me has the same spelling in the accusative and the ablative, so the ending alone does not show the case. The construction does. Allen and Greenough take the pronoun after a comparative, when quam is absent, as ablative. Pater is the nominative subject.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the clause. There is no quam.',
        lines: [
          { form: 'quia Pater major me est', sound: 'KWEE-ah PAH-ter MAH-yor meh est', gloss: 'because the Father is greater than I', note: 'me is ablative of comparison.', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'The case',
        body: 'A comparison with quam would repeat the case of the first member: major quam ego. This line uses the ablative instead.',
        lines: [
          { form: 'major me', sound: 'MAH-yor meh', gloss: 'greater than I', note: 'Ablative of comparison. No quam.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is me after major, and why is the spelling not enough?', answer: 'Ablative of comparison: than I. me is spelled the same in the accusative, so the construction decides. There is no quam.' },
      { prompt: 'What case is Pater?', answer: 'Nominative. The Father is the subject of est.' },
    ],
  }
}

function heWillConvict(): CourseLesson {
  return {
    slug: 'syn-he-will-convict',
    title: 'He will convict the world',
    aim: 'Hear arguet as the future main verb.',
    practices: ['arguet is future', 'venerit sits inside cum'],
    passage: { reference: 'John 16:8', href: read(16) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'When he has come, he will convict',
        body: 'venerit is future perfect inside cum: when he has come. arguet is future, and it is the main verb: he will convict. The g in arguet stays hard, because u follows, and the stressed vowel is that u. c before i in judicio is ch. justitia has an unstressed i before a vowel, so that ti is ts. The stressed ti earlier in the word keeps t.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the verse. Three de phrases name the matters. They are not the main verb.',
        lines: [
          { form: 'Et cum venerit ille, arguet mundum de peccato, et de justitia, et de judicio.', sound: 'et koom veh-NEH-reet EEL-leh, ahr-GOO-et MOON-doom deh pehk-KAH-toh, et deh yoos-TEE-tsee-ah, et deh yoo-DEE-chee-oh', gloss: 'And when he has come, he will convict the world of sin, and of justice, and of judgment.', note: 'arguet is the main verb. Future.', href: '/lexicon/L0006' },
        ],
      },
      {
        title: 'The main future',
        body: 'The cum clause sets the time. arguet does the work of the sentence.',
        lines: [
          { form: 'venerit', sound: 'veh-NEH-reet', gloss: 'he has come', note: 'Future perfect. Inside cum.' },
          { form: 'arguet', sound: 'ahr-GOO-et', gloss: 'he will convict', note: 'Future. The main verb. g before u is hard.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is arguet, and is it the main verb?', answer: 'Future. He will convict. Yes, it is the main verb.' },
      { prompt: 'Where does venerit sit, and what tense is it?', answer: 'Inside cum. Future perfect: when he has come. It is not the main verb.' },
      { prompt: 'How do you say arguet and justitia?', answer: 'ahr-GOO-et. yoos-TEE-tsee-ah: the stressed ti keeps t, and the unstressed ti before a is ts.' },
    ],
  }
}

function thisIsEternalLife(): CourseLesson {
  return {
    slug: 'syn-this-is-eternal-life',
    title: 'This is eternal life',
    aim: 'Hear ut cognoscant as content, not as purpose.',
    practices: ['The ut clause tells what the life is', 'est is the main verb'],
    passage: { reference: 'John 17:3', href: read(17) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'A clause in place of a noun',
        body: 'est is the main verb: this is eternal life. ut cognoscant stands in apposition to that life. It tells what the life is: that they know you. That is a content clause, not a purpose. cognoscant is subjunctive inside the ut. sc before a stays sk. Only sc before e or i is sh. gn is ny. Keep autem in the line.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the verse. æ in æterna is eh. Hæc is one syllable.',
        lines: [
          { form: 'Hæc est autem vita æterna: ut cognoscant te, solum Deum verum, et quem misisti Jesum Christum.', sound: 'hek est OW-tem VEE-tah eh-TER-nah: oot koh-NYOHS-kahnt teh, SOH-loom DEH-oom VEH-room, et kwem mee-SEES-tee YEH-soom KREES-toom', gloss: 'And this is eternal life: that they know you, the only true God, and Jesus Christ whom you have sent.', note: 'ut cognoscant is content. æ is eh.', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'Not a purpose',
        body: 'A purpose would tell why something is done. This ut tells what the life consists in.',
        lines: [
          { form: 'vita æterna', sound: 'VEE-tah eh-TER-nah', gloss: 'eternal life', note: 'The noun the ut clause explains.' },
          { form: 'ut cognoscant', sound: 'oot koh-NYOHS-kahnt', gloss: 'that they know', note: 'Content. Subjunctive. Not the main verb. gn is ny.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is ut cognoscant purpose or content?', answer: 'Content. It tells what eternal life is: that they know you. It is not a purpose.' },
      { prompt: 'Which verb is the main verb?', answer: 'est. This is eternal life. cognoscant is inside ut.' },
    ],
  }
}

function thatScriptureBeFulfilled(): CourseLesson {
  return {
    slug: 'syn-that-scripture-be-fulfilled',
    title: 'That the Scripture might be fulfilled',
    aim: 'Keep impleatur inside ut from becoming the main verb.',
    practices: ['periit is the main verb', 'ut impleatur is purpose'],
    passage: { reference: 'John 17:12', href: read(17) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'So that the Scripture might be fulfilled',
        body: 'periit means perished. That is the main verb of the clause, and the clause denies it of all but one. ut Scriptura impleatur is purpose: so that the Scripture might be fulfilled. impleatur is present subjunctive. It is not the main verb. ti in perditionis is ts, because the i is unstressed and stands before a vowel.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the clause. The exception and the purpose both follow the main verb.',
        lines: [
          { form: 'et nemo ex eis periit, nisi filius perditionis, ut Scriptura impleatur.', sound: 'et NEH-moh eks EH-ees PEH-ree-eet, NEE-see FEE-lee-oos per-dee-tsee-OH-nees, oot skreep-TOO-rah eem-pleh-AH-toor', gloss: 'and none of them perished, except the son of perdition, so that the Scripture might be fulfilled.', note: 'impleatur is inside ut. ti before a vowel is ts.', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'The main verb',
        body: 'periit carries the report. The ut clause tells the purpose of that exception.',
        lines: [
          { form: 'periit', sound: 'PEH-ree-eet', gloss: 'perished', note: 'Perfect. The main verb.' },
          { form: 'ut Scriptura impleatur', sound: 'oot skreep-TOO-rah eem-pleh-AH-toor', gloss: 'so that the Scripture might be fulfilled', note: 'Purpose. Subjunctive.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb?', answer: 'periit. None of them perished.' },
      { prompt: 'What is ut Scriptura impleatur?', answer: 'A purpose clause. So that the Scripture might be fulfilled. impleatur is not the main verb.' },
    ],
  }
}

function ifMyKingdom(): CourseLesson {
  return {
    slug: 'syn-if-my-kingdom',
    title: 'If my kingdom were of this world',
    aim: 'Hear the imperfect subjunctive in a present contrary to fact.',
    practices: ['esset and decertarent are contrary to fact', 'est states the fact'],
    passage: { reference: 'John 18:36', href: read(18) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'It is not of this world',
        body: 'esset and decertarent are imperfect subjunctive. They mark a present contrary to fact: if my kingdom were of this world, my servants would be fighting. The kingdom is not of this world, and they are not fighting. The real state uses the indicative: non est. c before e in decertarent is ch. gn in regnum is ny. utique keeps t, because the i is not followed by a vowel.',
      },
    ],
    steps: [
      {
        title: 'The condition',
        body: 'Say the condition. Then say the fact that closes the verse.',
        lines: [
          { form: 'Si ex hoc mundo esset regnum meum, ministri mei utique decertarent', sound: 'see eks hok MOON-doh EHS-set REH-nyoom MEH-oom, mee-NEES-tree MEH-ee OO-tee-kweh deh-cher-TAH-rent', gloss: 'If my kingdom were of this world, my servants would fight', note: 'Imperfect subjunctive. gn is ny. c before e is ch.' },
          { form: 'nunc autem regnum meum non est hinc.', sound: 'noonk OW-tem REH-nyoom MEH-oom non est heenk', gloss: 'but now my kingdom is not from here.', note: 'est is indicative. The fact.' },
        ],
      },
      {
        title: 'Mood',
        body: 'The unreal case is subjunctive. The actual case is indicative.',
        lines: [
          { form: 'esset', sound: 'EHS-set', gloss: 'were', note: 'Imperfect subjunctive.' },
          { form: 'decertarent', sound: 'deh-cher-TAH-rent', gloss: 'would fight', note: 'Imperfect subjunctive. c before e is ch.' },
          { form: 'non est', sound: 'non est', gloss: 'is not', note: 'Present indicative.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood are esset and decertarent, and why?', answer: 'Imperfect subjunctive. The condition is contrary to fact. The kingdom is not of this world.' },
      { prompt: 'Which verb states the fact?', answer: 'est, in non est. My kingdom is not from here. That verb is indicative.' },
    ],
  }
}

function forThisIWasBorn(): CourseLesson {
  return {
    slug: 'syn-for-this-i-was-born',
    title: 'For this I came into the world',
    aim: 'Hear perhibeam inside a purpose ut.',
    practices: ['veni is a main verb', 'ut perhibeam tells the purpose'],
    passage: { reference: 'John 18:37', href: read(18) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'In order to bear witness',
        body: 'natus sum and veni are the verbs of the coming: I was born, and I came. ut testimonium perhibeam is purpose: in order that I may bear witness to the truth. perhibeam is present subjunctive. It is not the main verb. testimonium does not make ti into ts, because that i is followed by m, not by a vowel.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the sentence. The purpose is the last clause.',
        lines: [
          { form: 'Ego in hoc natus sum, et ad hoc veni in mundum, ut testimonium perhibeam veritati', sound: 'EH-goh in hok NAH-toos soom, et ahd hok VEH-nee in MOON-doom, oot tehs-tee-MOH-nee-oom per-HEE-beh-ahm veh-ree-TAH-tee', gloss: 'For this I was born, and for this I came into the world, that I may bear witness to the truth', note: 'perhibeam is inside ut.', href: '/lexicon/L0018' },
        ],
      },
      {
        title: 'Purpose',
        body: 'veni states the coming. The ut clause states why.',
        lines: [
          { form: 'veni', sound: 'VEH-nee', gloss: 'I came', note: 'Perfect. A main verb of the sentence.' },
          { form: 'ut testimonium perhibeam', sound: 'oot tehs-tee-MOH-nee-oom per-HEE-beh-ahm', gloss: 'that I may bear witness', note: 'Purpose. Subjunctive. Not the main verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is ut testimonium perhibeam veritati?', answer: 'A purpose clause. In order to bear witness to the truth. perhibeam is subjunctive.' },
      { prompt: 'Which verbs carry the coming?', answer: 'natus sum and veni. I was born, and I came. perhibeam is not the main verb.' },
    ],
  }
}

function toHisMother(): CourseLesson {
  return {
    slug: 'syn-to-his-mother',
    title: 'He says to his mother',
    aim: 'Hear matri as the dative of the person addressed.',
    practices: ['dicit matri, he says to his mother', 'filius is nominative'],
    passage: { reference: 'John 19:26', href: read(19) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'To his mother',
        body: 'dicit means he says. The person spoken to stands in the dative. matri is that dative, and suæ agrees with it. filius is nominative, the predicate of the saying: behold your son. The son is not the person addressed. c before i in dicit is ch. æ in suæ is eh. ecce is t-ch.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the speech and the words that introduce it.',
        lines: [
          { form: 'dicit matri suæ: Mulier, ecce filius tuus.', sound: 'DEE-cheet MAH-tree SOO-eh: MOO-lee-er, EHT-cheh FEE-lee-oos TOO-oos', gloss: 'he says to his mother: Woman, behold your son.', note: 'matri is dative. c before i is ch. æ is eh.', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'Two cases',
        body: 'matri receives the saying. filius is what the saying names.',
        lines: [
          { form: 'matri suæ', sound: 'MAH-tree SOO-eh', gloss: 'to his mother', note: 'Dative. The person addressed.' },
          { form: 'filius tuus', sound: 'FEE-lee-oos TOO-oos', gloss: 'your son', note: 'Nominative. The predicate of ecce.', href: '/lexicon/L0032' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is matri, and what does it tell?', answer: 'Dative. He says to his mother. suæ agrees with it.' },
      { prompt: 'What case is filius?', answer: 'Nominative. Behold your son. It is not the person addressed.' },
    ],
  }
}

function itIsFinished(): CourseLesson {
  return {
    slug: 'syn-it-is-finished',
    title: 'It is finished',
    aim: 'Hear Consummatum est as the main verb, and accepisset inside cum.',
    practices: ['Consummatum est is perfect', 'The verb inside cum is not the main verb'],
    passage: { reference: 'John 19:30', href: read(19) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Finished',
        body: 'Consummatum est is perfect passive: it has been finished. That is the main verb of the saying, and of the sentence that frames it. accepisset is pluperfect subjunctive inside cum: when he had received. A verb inside cum is not the main verb. cc before e in accepisset is t-ch. c before e in acetum is ch.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the sentence through Consummatum est. Keep ergo.',
        lines: [
          { form: 'Cum ergo accepisset Jesus acetum, dixit: Consummatum est.', sound: 'koom ER-goh aht-cheh-PEES-set YEH-soos ah-CHEH-toom, DEEK-seet: kon-soom-MAH-toom est', gloss: 'When Jesus had therefore received the vinegar, he said: It is finished.', note: 'Consummatum est is the main verb of the saying. cc before e is t-ch.' },
        ],
      },
      {
        title: 'Inside cum',
        body: 'The cum clause sets the time. The word he speaks is the perfect.',
        lines: [
          { form: 'accepisset', sound: 'aht-cheh-PEES-set', gloss: 'he had received', note: 'Pluperfect subjunctive. Inside cum.' },
          { form: 'Consummatum est', sound: 'kon-soom-MAH-toom est', gloss: 'it is finished', note: 'Perfect passive. The main verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is Consummatum est, and is it the main verb?', answer: 'Perfect passive. It has been finished. Yes. It is the verb of the saying.' },
      { prompt: 'Where does accepisset sit?', answer: 'Inside cum. When he had received. It is not the main verb.' },
      { prompt: 'How do you say accepisset and acetum?', answer: 'aht-cheh-PEES-set. cc before e is t-ch. acetum is ah-CHEH-toom. c before e is ch.' },
    ],
  }
}

function myLordAndMyGod(): CourseLesson {
  return {
    slug: 'syn-my-lord-and-my-god',
    title: 'My Lord and my God',
    aim: 'Hear Dominus as a nominative confession, and Thoma as a vocative.',
    practices: ['Dominus is not the vocative Domine', 'Thoma addresses Thomas'],
    passage: { reference: 'John 20:28–29', href: read(20) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Confession and address',
        body: 'Dominus meus et Deus meus is nominative. Thomas is confessing who Jesus is, not calling “Lord” in the vocative Domine. The vocative of dominus is Domine, and that is not the form here. Deus has the same spelling in the nominative and the vocative, so the pair hangs on Dominus. In the next verse Thoma is vocative: Thomas. It addresses him.',
      },
    ],
    steps: [
      {
        title: 'The confession',
        body: 'Say Thomas’s words. Both nouns are nominative.',
        lines: [
          { form: 'Dominus meus et Deus meus.', sound: 'DOH-mee-noos MEH-oos et DEH-oos MEH-oos', gloss: 'My Lord and my God.', note: 'Nominative. Not Domine.', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'The address',
        body: 'The next verse names Thomas in the vocative, and then states what he did.',
        lines: [
          { form: 'Quia vidisti me, Thoma, credidisti', sound: 'KWEE-ah vee-DEES-tee meh, TOH-mah, kreh-dee-DEES-tee', gloss: 'Because you have seen me, Thomas, you have believed', note: 'Thoma is vocative.', href: '/lexicon/L0020' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is Dominus, and how is it different from Domine?', answer: 'Nominative. Domine would be the vocative, the form of address. This line confesses: my Lord.' },
      { prompt: 'What case is Thoma?', answer: 'Vocative. It addresses Thomas.' },
    ],
  }
}

function theseAreWritten(): CourseLesson {
  return {
    slug: 'syn-these-are-written',
    title: 'These are written that you may believe',
    aim: 'Tell a purpose ut from the quia of content inside it.',
    practices: ['ut credatis is purpose', 'quia ... est is content'],
    passage: { reference: 'John 20:31', href: read(20) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'Written in order that',
        body: 'scripta sunt is the main verb: these are written. ut credatis is purpose: so that you may believe. Inside that purpose, quia Jesus est Christus Filius Dei is content: that Jesus is the Christ, the Son of God. The verb est sits inside quia. It is indicative, and it is not the purpose verb. The purpose verb is credatis, subjunctive. A second ut, ut ... habeatis, is purpose again.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the verse. Keep autem. Hæc is one syllable.',
        lines: [
          { form: 'Hæc autem scripta sunt ut credatis, quia Jesus est Christus Filius Dei: et ut credentes, vitam habeatis in nomine ejus.', sound: 'hek OW-tem SKREEP-tah soont oot kreh-DAH-tees, KWEE-ah YEH-soos est KREE-stoos FEE-lee-oos DEH-ee: et oot kreh-DEN-tehs, VEE-tahm hah-beh-AH-tees in NOH-mee-neh EH-yoos', gloss: 'But these are written so that you may believe that Jesus is the Christ, the Son of God, and so that believing you may have life in his name.', note: 'credatis is purpose. est is inside quia.', href: '/lexicon/L0021' },
        ],
      },
      {
        title: 'Purpose and content',
        body: 'The writing has a purpose. The purpose has a content.',
        lines: [
          { form: 'scripta sunt', sound: 'SKREEP-tah soont', gloss: 'are written', note: 'The main verb.' },
          { form: 'ut credatis', sound: 'oot kreh-DAH-tees', gloss: 'so that you may believe', note: 'Purpose. Subjunctive.' },
          { form: 'quia Jesus est', sound: 'KWEE-ah YEH-soos est', gloss: 'that Jesus is', note: 'Content. Indicative inside the purpose.', href: '/lexicon/L0021' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is ut credatis, and what is quia Jesus est Christus?', answer: 'ut credatis is purpose. quia Jesus est Christus is the content of that believing: that Jesus is the Christ.' },
      { prompt: 'Which verb is the main verb of the verse?', answer: 'scripta sunt. These are written. credatis and est are not the main verb.' },
    ],
  }
}

function youKnowThatILoveYou(): CourseLesson {
  return {
    slug: 'syn-you-know-that-i-love-you',
    title: 'You know that I love you',
    aim: 'Keep amo inside quia from becoming the main verb.',
    practices: ['scis is the main verb', 'quia amo is the content'],
    passage: { reference: 'John 21:15', href: read(21) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The content of knowing',
        body: 'scis means you know. quia amo te tells what is known: that I love you. amo sits inside quia. It is not the main verb. sc before i in scis is sh. ti in Etiam is ts, because the i is unstressed and stands before a vowel. Domine is vocative, the address, and it is not the new point of this lesson.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say Peter’s reply.',
        lines: [
          { form: 'Etiam Domine, tu scis quia amo te.', sound: 'EH-tsee-ahm DOH-mee-neh, too shees KWEE-ah AH-moh teh', gloss: 'Yes, Lord, you know that I love you.', note: 'amo is inside quia. sc before i is sh.', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'The two verbs',
        body: 'scis carries the reply. amo fills in the content.',
        lines: [
          { form: 'scis', sound: 'shees', gloss: 'you know', note: 'The main verb. sc before i is sh.' },
          { form: 'amo', sound: 'AH-moh', gloss: 'I love', note: 'Inside quia. Not the main verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb?', answer: 'scis. You know.' },
      { prompt: 'What does quia amo te do?', answer: 'It gives the content: that I love you. amo is not the main verb.' },
      { prompt: 'How do you say Etiam and scis?', answer: 'EH-tsee-ahm. ti before a vowel is ts. scis is shees. sc before i is sh.' },
    ],
  }
}

function iWantHimToStay(): CourseLesson {
  return {
    slug: 'syn-i-want-him-to-stay',
    title: 'I want him to remain',
    aim: 'Hear manere as an infinitive, not a second main verb.',
    practices: ['volo is the finite verb', 'manere completes it'],
    passage: { reference: 'John 21:22', href: read(21) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The infinitive completes volo',
        body: 'volo means I want. It is the finite main verb. manere is the infinitive: to remain. It tells what he wants, and it is not a second finite verb. eum is the accusative subject of that infinitive: him. donec veniam adds a limit, and veniam is subjunctive inside donec. The new point is the infinitive.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the clause through veniam.',
        lines: [
          { form: 'Sic eum volo manere donec veniam', sound: 'seek EH-oom VOH-loh mah-NEH-reh DOH-nek VEH-nee-ahm', gloss: 'I want him to remain thus until I come', note: 'manere is infinitive. volo is the finite verb.' },
        ],
      },
      {
        title: 'Finite and infinitive',
        body: 'A finite manet would say he remains, as its own statement. manere does not do that. It hangs on volo.',
        lines: [
          { form: 'volo', sound: 'VOH-loh', gloss: 'I want', note: 'Present indicative. The main verb.' },
          { form: 'manere', sound: 'mah-NEH-reh', gloss: 'to remain', note: 'Infinitive. Not a finite main verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What form is manere, and what is the main verb?', answer: 'manere is infinitive. volo is the main verb: I want.' },
      { prompt: 'What case is eum?', answer: 'Accusative. It is the subject of the infinitive manere: him.' },
    ],
  }
}

function theDiscipleWhoBearsWitness(): CourseLesson {
  return {
    slug: 'syn-the-disciple-who-bears-witness',
    title: 'The disciple who bears witness',
    aim: 'Keep perhibet inside qui from becoming the main verb.',
    practices: ['est is the main verb', 'qui perhibet identifies the disciple'],
    passage: { reference: 'John 21:24', href: read(21) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'The relative identifies him',
        body: 'est is the main verb: this is that disciple. qui testimonium perhibet tells which disciple: the one who bears witness. perhibet sits inside the relative. It is not the main verb. sc before i in discipulus is sh.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the opening of the verse.',
        lines: [
          { form: 'Hic est discipulus ille qui testimonium perhibet de his', sound: 'heek est dee-SHEE-poo-loos EEL-leh kwee tehs-tee-MOH-nee-oom PER-hee-bet deh hees', gloss: 'This is that disciple who bears witness of these things', note: 'perhibet is inside qui. sc before i is sh.' },
        ],
      },
      {
        title: 'The main verb',
        body: 'est identifies him. The relative only adds which disciple is meant.',
        lines: [
          { form: 'Hic est', sound: 'heek est', gloss: 'This is', note: 'The main verb.' },
          { form: 'qui testimonium perhibet', sound: 'kwee tehs-tee-MOH-nee-oom PER-hee-bet', gloss: 'who bears witness', note: 'Inside the relative. Not the main verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which verb is the main verb?', answer: 'est. This is that disciple.' },
      { prompt: 'Where does perhibet sit?', answer: 'Inside qui. It tells which disciple. It is not the main verb.' },
    ],
  }
}

function ifTheyWereWritten(): CourseLesson {
  return {
    slug: 'syn-if-they-were-written',
    title: 'If they were written one by one',
    aim: 'Hear scribantur as a subjunctive in the condition.',
    practices: ['scribantur is not the main verb', 'arbitror carries the sentence'],
    passage: { reference: 'John 21:25', href: read(21) },
    status: 'ready',
    stageId: 'syntax',
    notes: [
      {
        title: 'If they should be written',
        body: 'scribantur is present subjunctive: if they should be written. It sits in the condition quæ si. The main verb is arbitror, I suppose. capere and posse are infinitives completing that verb: that the world could not contain the books. They are not finite main verbs. æ in quæ is eh. c in capere stays hard, because a follows.',
      },
    ],
    steps: [
      {
        title: 'The line',
        body: 'Say the sentence from quæ. The books are the object at the end.',
        lines: [
          { form: 'quæ si scribantur per singula, nec ipsum arbitror mundum capere posse eos, qui scribendi sunt, libros.', sound: 'kweh see skree-BAHN-toor per SEEN-goo-lah, nek EEP-soom AHR-bee-tror MOON-doom KAH-peh-reh POHS-seh EH-ohs, kwee skree-BEN-dee soont, LEE-brohs', gloss: 'which, if they were written one by one, I suppose that not even the world itself could contain the books that would be written.', note: 'scribantur is subjunctive. arbitror is the main verb. æ is eh.' },
        ],
      },
      {
        title: 'The mood',
        body: 'The condition is subjunctive. The supposition is indicative.',
        lines: [
          { form: 'scribantur', sound: 'skree-BAHN-toor', gloss: 'they should be written', note: 'Present subjunctive. Inside si.' },
          { form: 'arbitror', sound: 'AHR-bee-tror', gloss: 'I suppose', note: 'Present indicative. The main verb.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What mood is scribantur, and is it the main verb?', answer: 'Present subjunctive, in the condition if they should be written. It is not the main verb.' },
      { prompt: 'Which verb is the main verb?', answer: 'arbitror. I suppose. capere and posse are infinitives with it.' },
    ],
  }
}

export const latinSyntaxLessons: CourseLesson[] = [
  theWordWasGod(),
  sentFromGod(),
  heGaveThem(),
  theWordBecameFlesh(),
  fullOfGrace(),
  whoIsInTheBosom(),
  whoTakesAwaySin(),
  comeAndSee(),
  whereItWasFrom(),
  inThreeDays(),
  weKnowThat(),
  unlessOneIsBorn(),
  whatIsBorn(),
  godSoLoved(),
  notSentToJudge(),
  unbelievingTowardTheSon(),
  ifYouKnew(),
  theWaterIWillGive(),
  suchAsWorshipHim(),
  inSpiritAndTruth(),
  myFoodIs(),
  doNotMarvel(),
  willNotHunger(),
  notMyOwnWill(),
  unlessYouEat(),
  spiritAndLife(),
  letHimCome(),
  thoseWhoWouldReceive(),
  youWillDie(),
  whenYouHaveLifted(),
  aSlaveOfSin(),
  beforeAbrahamWas(),
  thatTheWorksAppear(),
  whichIsTranslatedSent(),
  theGoodShepherd(),
  becauseILayItDown(),
  iAndTheFatherAreOne(),
  ifYouHadBeenHere(),
  evenIfHeDies(),
  eyesLifted(),
  lazarusComeForth(),
  sonsOfLight(),
  greaterThanI(),
  heWillConvict(),
  thisIsEternalLife(),
  thatScriptureBeFulfilled(),
  ifMyKingdom(),
  forThisIWasBorn(),
  toHisMother(),
  itIsFinished(),
  myLordAndMyGod(),
  theseAreWritten(),
  youKnowThatILoveYou(),
  iWantHimToStay(),
  theDiscipleWhoBearsWitness(),
  ifTheyWereWritten(),
]


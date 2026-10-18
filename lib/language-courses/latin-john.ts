import type { CourseLesson } from './types'

const john1 = '/word/read?book=John&chapter=1&translation=VUL'
const john2 = '/word/read?book=John&chapter=2&translation=VUL'

function allThings(): CourseLesson {
  return {
    slug: 'all-things',
    title: 'All things were made',
    aim: 'Hear erat as a state, and facta sunt as a making that is finished.',
    practices: ['erat for a state, facta sunt for a finished making', 'omnia is plural, and facta sunt is plural with it'],
    passage: { reference: 'John 1:2–3', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'Was, and was made',
        body: 'erat is the past of sum. It names a state: was. facta sunt and factum est are from facio, I make. They name a making that is finished: were made, was made. omnia is plural, so the verb with it is plural. Latin does not copy the Greek habit of a singular verb there.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Verse 2 uses erat. This one was already in the beginning with God. Say the line, then the words.',
        lines: [
          { form: 'Hoc erat in principio apud Deum.', sound: 'ohk EH-rat in preen-CHEE-pee-oh AH-pood DEH-oom', gloss: 'This was in the beginning with God.', note: 'Hoc points back to Verbum. The h is only a light breath.' },
        ],
      },
      {
        title: 'The words',
        body: 'per takes the object form. sine takes the form that means by or with. The same word changes its ending.',
        lines: [
          { form: 'Omnia', sound: 'OM-nee-ah', gloss: 'all things', note: 'Plural.' },
          { form: 'per ipsum', sound: 'per EEP-soom', gloss: 'through him', note: 'per takes the object form.' },
          { form: 'sine ipso', sound: 'SEE-neh EEP-soh', gloss: 'without him', note: 'sine takes ipso, not ipsum.' },
          { form: 'nihil', sound: 'NEE-heel', gloss: 'nothing' },
        ],
      },
      {
        title: 'Were made',
        body: 'facta matches omnia, so the verb is plural: were made. factum matches nihil, so that verb is singular: was made. erat, in the line you just said, is not this verb. It only says was.',
        lines: [
          { form: 'facta sunt', sound: 'FAHK-tah soont', gloss: 'were made' },
          { form: 'factum est', sound: 'FAHK-toom est', gloss: 'was made' },
          { form: 'quod factum est', sound: 'kwod FAHK-toom est', gloss: 'that which was made' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say verse 3 aloud. All things were made through him, and without him nothing was made that was made.',
        lines: [
          { form: 'Omnia per ipsum facta sunt', sound: 'OM-nee-ah per EEP-soom FAHK-tah soont', gloss: 'All things were made through him' },
          { form: 'et sine ipso factum est nihil', sound: 'et SEE-neh EEP-soh FAHK-toom est NEE-heel', gloss: 'and without him nothing was made' },
        ],
      },
    ],
    checks: [
      { prompt: 'In Hoc erat in principio, does erat name a state or a finished making?', answer: 'A state. erat means was.' },
      { prompt: 'Why is the verb facta sunt, and not a singular verb, with Omnia?', answer: 'Omnia, all things, is plural, and facta sunt is plural with it.' },
      { prompt: 'What is the difference between ipsum and ipso in this verse?', answer: 'per ipsum is through him. sine ipso is without him. sine takes ipso.' },
    ],
  }
}

function lifeAndLight(): CourseLesson {
  return {
    slug: 'life-and-light',
    title: 'Life and light',
    aim: 'Hear eam as it, feminine, because lux is feminine.',
    practices: ['eam matches lux', 'Latin has no word for the'],
    passage: { reference: 'John 1:4–5', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'The ending shows the gender',
        body: 'Latin has no word for the. lux, light, is feminine, so the word for it is eam, not a neuter form. tenebræ is plural, and comprehenderunt matches that plural. The verb means grasp or seize. The English of this line is often has not overcome.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'In him was life, and the life was the light of men. vita and lux are both subject forms. Say the line.',
        lines: [
          { form: 'In ipso vita erat', sound: 'in EEP-soh VEE-tah EH-rat', gloss: 'In him was life' },
          { form: 'vita erat lux hominum', sound: 'VEE-tah EH-rat looks HOH-mee-noom', gloss: 'the life was the light of men', note: 'hominum is of men.' },
        ],
      },
      {
        title: 'The words',
        body: 'lux is light. The c in lucet is soft, because e follows. tenebræ uses the eh sound of æ.',
        lines: [
          { form: 'lux', sound: 'looks', gloss: 'light', note: 'Feminine.' },
          { form: 'in tenebris', sound: 'in TEH-neh-brees', gloss: 'in the darkness' },
          { form: 'lucet', sound: 'LOO-chet', gloss: 'shines', note: 'c before e is ch.' },
          { form: 'tenebræ', sound: 'TEH-neh-breh', gloss: 'the darkness', note: 'Plural. æ is eh.' },
        ],
      },
      {
        title: 'eam',
        body: 'eam is it, and it is feminine because lux is feminine. The darkness did not grasp the light. There is no separate word for the in lux hominum.',
        lines: [
          { form: 'eam', sound: 'EH-ahm', gloss: 'it', note: 'Feminine, for lux.' },
          { form: 'non comprehenderunt', sound: 'non kom-preh-hen-DEH-roont', gloss: 'did not grasp', note: 'The English of the line is often did not overcome.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say verse 5. The light shines in the darkness, and the darkness did not grasp it.',
        lines: [
          { form: 'et lux in tenebris lucet', sound: 'et looks in TEH-neh-brees LOO-chet', gloss: 'and the light shines in the darkness' },
          { form: 'et tenebræ eam non comprehenderunt', sound: 'et TEH-neh-breh EH-ahm non kom-preh-hen-DEH-roont', gloss: 'and the darkness did not grasp it' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is the word for it eam, not a neuter form?', answer: 'lux, light, is feminine. eam matches it.' },
      { prompt: 'What does lucet mean, and why does the c sound like ch?', answer: 'It means shines. c before e is ch.' },
      { prompt: 'Does lux hominum contain a word for the?', answer: 'No. Latin has no word for the. The ending and the sense carry it.' },
    ],
  }
}

function aWitness(): CourseLesson {
  return {
    slug: 'a-witness',
    title: 'A man sent from God',
    aim: 'Read ut with a subjunctive as in order that.',
    practices: ['ut testimonium perhiberet, that he might bear witness', 'ut omnes crederent, that all might believe'],
    passage: { reference: 'John 1:6–8', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'ut and the purpose',
        body: 'ut with a subjunctive is in order that. perhiberet is that he might bear witness. crederent is that they might believe. homo answers ἄνθρωπος. One note, then stay with the Latin.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'There was a man sent from God, whose name was John. Say the line before you take it apart.',
        lines: [
          { form: 'Fuit homo missus a Deo', sound: 'FOO-eet HOH-moh MEES-soos ah DEH-oh', gloss: 'There was a man sent from God', href: '/lexicon/L0037' },
          { form: 'cui nomen erat Joannes', sound: 'kwee NOH-men EH-rat yoh-AHN-nehs', gloss: 'whose name was John' },
        ],
      },
      {
        title: 'The words',
        body: 'In testimonium the letters sti keep a plain t. The ts sound is for ti before a vowel, and only when s, t, or x does not stand in front.',
        lines: [
          { form: 'Hic venit', sound: 'eek VEH-neet', gloss: 'he came' },
          { form: 'in testimonium', sound: 'in teh-stee-MOH-nee-oom', gloss: 'as a witness', note: 'sti keeps t.' },
          { form: 'de lumine', sound: 'deh LOO-mee-neh', gloss: 'about the light' },
          { form: 'per illum', sound: 'per EEL-loom', gloss: 'through him' },
        ],
      },
      {
        title: 'In order that',
        body: 'The two ut clauses give the purpose. He came as a witness so that he might bear witness about the light, and so that all might believe through him.',
        lines: [
          { form: 'ut testimonium perhiberet', sound: 'oot teh-stee-MOH-nee-oom per-hee-BEH-ret', gloss: 'that he might bear witness' },
          { form: 'ut omnes crederent', sound: 'oot OM-nehs KREH-deh-rent', gloss: 'that all might believe' },
        ],
      },
      {
        title: 'Say it again',
        body: 'He was not the light. The line turns back to the purpose: but that he might bear witness about the light.',
        lines: [
          { form: 'Non erat ille lux', sound: 'non EH-rat EEL-leh looks', gloss: 'He was not the light' },
          { form: 'sed ut testimonium perhiberet de lumine', sound: 'sed oot teh-stee-MOH-nee-oom per-hee-BEH-ret deh LOO-mee-neh', gloss: 'but that he might bear witness about the light' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut with a subjunctive mean in these verses?', answer: 'In order that. It gives the purpose.' },
      { prompt: 'What is the purpose of ut omnes crederent per illum?', answer: 'That all might believe through him.' },
      { prompt: 'Why is the t in testimonium not the ts sound?', answer: 'sti keeps a plain t. The ts sound is ti before a vowel, and not after s.' },
    ],
  }
}

function hisOwn(): CourseLesson {
  return {
    slug: 'his-own',
    title: 'He came to his own',
    aim: 'Read non with an indicative verb as the not of a fact.',
    practices: ['non cognovit, did not know', 'non receperunt, did not receive'],
    passage: { reference: 'John 1:9–11', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'non denies a fact',
        body: 'non with an indicative verb denies a fact. non cognovit, did not know. non receperunt, did not receive. venientem matches hominem, so this Latin line says every person who comes into this world.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The true light was, the light that gives light to everyone coming into this world. Say the line.',
        lines: [
          { form: 'Erat lux vera', sound: 'EH-rat looks VEH-rah', gloss: 'The true light was', note: 'vera matches lux.' },
          { form: 'quæ illuminat omnem hominem', sound: 'kweh eel-LOO-mee-naht OM-nem HOH-mee-nem', gloss: 'which gives light to everyone' },
          { form: 'venientem in hunc mundum', sound: 'veh-nee-EN-tem in oonk MOON-doom', gloss: 'coming into this world', note: 'venientem matches hominem.' },
        ],
      },
      {
        title: 'The words',
        body: 'eum is him, the object form. cognovit keeps the ny sound of gn. The c in receperunt is ch, because e follows.',
        lines: [
          { form: 'in mundo', sound: 'in MOON-doh', gloss: 'in the world' },
          { form: 'mundus', sound: 'MOON-doos', gloss: 'the world' },
          { form: 'eum', sound: 'EH-oom', gloss: 'him', note: 'Object form.' },
          { form: 'cognovit', sound: 'koh-NYOH-veet', gloss: 'knew', note: 'gn is ny.' },
          { form: 'receperunt', sound: 'reh-cheh-PEH-roont', gloss: 'received', note: 'c before e is ch.' },
        ],
      },
      {
        title: 'Did not',
        body: 'non cognovit denies the fact: the world did not know him. non receperunt denies the other fact: his own people did not receive him.',
        lines: [
          { form: 'mundus eum non cognovit', sound: 'MOON-doos EH-oom non koh-NYOH-veet', gloss: 'the world did not know him' },
          { form: 'sui eum non receperunt', sound: 'SOO-ee EH-oom non reh-cheh-PEH-roont', gloss: 'his own people did not receive him' },
        ],
      },
      {
        title: 'Say it again',
        body: 'in propria is into his own. sui is his own people. Say verse 11.',
        lines: [
          { form: 'In propria venit', sound: 'in PROH-pree-ah VEH-neet', gloss: 'He came into his own' },
          { form: 'et sui eum non receperunt', sound: 'et SOO-ee EH-oom non reh-cheh-PEH-roont', gloss: 'and his own people did not receive him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does non cognovit deny?', answer: 'A fact: the world did not know him.' },
      { prompt: 'What does non receperunt mean?', answer: 'Did not receive.' },
      { prompt: 'Which noun does venientem match?', answer: 'hominem. The Latin says every person coming into this world.' },
    ],
  }
}

function childrenOfGod(): CourseLesson {
  return {
    slug: 'children-of-god',
    title: 'The right to become children',
    aim: 'Read fieri as to become, after he gave them the right.',
    practices: ['dedit eis potestatem filios Dei fieri', 'filios as the object form with fieri'],
    passage: { reference: 'John 1:12–13', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'The infinitive',
        body: 'fieri means to become. dedit eis potestatem filios Dei fieri: he gave them the right to become children of God. filios is the object form. Filius answers υἱός.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'As many as received him, he gave them the right to become children of God. Say the line in two pieces.',
        lines: [
          { form: 'Quotquot autem receperunt eum', sound: 'KWOT-kwot OW-tem reh-cheh-PEH-roont EH-oom', gloss: 'But as many as received him' },
          { form: 'dedit eis potestatem', sound: 'DEH-deet EH-ees poh-teh-STAH-tem', gloss: 'he gave them the right' },
        ],
      },
      {
        title: 'The words',
        body: 'eis is to them. ejus is of him. The j in ejus is the y sound.',
        lines: [
          { form: 'eis', sound: 'EH-ees', gloss: 'to them' },
          { form: 'filios', sound: 'FEE-lee-ohs', gloss: 'sons, children', note: 'Object form.', href: '/lexicon/L0032' },
          { form: 'Dei', sound: 'DEH-ee', gloss: 'of God', href: '/lexicon/L0020' },
          { form: 'in nomine ejus', sound: 'in NOH-mee-neh EH-yoos', gloss: 'in his name' },
        ],
      },
      {
        title: 'To become',
        body: 'fieri is to become. The right he gave is the right to become children of God. The next verse says they were born of God. ex with the following form means of or from.',
        lines: [
          { form: 'filios Dei fieri', sound: 'FEE-lee-ohs DEH-ee FEE-eh-ree', gloss: 'to become children of God' },
          { form: 'ex Deo nati sunt', sound: 'eks DEH-oh NAH-tee soont', gloss: 'were born of God', note: 'ex takes Deo.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Not of blood, nor of the will of the flesh, nor of the will of a man, but of God.',
        lines: [
          { form: 'non ex sanguinibus', sound: 'non eks sahn-GWEE-nee-boos', gloss: 'not of blood' },
          { form: 'neque ex voluntate carnis', sound: 'NEH-kweh eks voh-loon-TAH-teh KAR-nees', gloss: 'nor of the will of the flesh', href: '/lexicon/L0002' },
          { form: 'neque ex voluntate viri', sound: 'NEH-kweh eks voh-loon-TAH-teh VEE-ree', gloss: 'nor of the will of a man' },
          { form: 'sed ex Deo nati sunt', sound: 'sed eks DEH-oh NAH-tee soont', gloss: 'but of God they were born' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does fieri mean in dedit eis potestatem filios Dei fieri?', answer: 'To become. He gave them the right to become children of God.' },
      { prompt: 'What form is filios?', answer: 'The object form: sons, children, with fieri.' },
      { prompt: 'What does ex Deo nati sunt mean?', answer: 'They were born of God. ex takes Deo.' },
    ],
  }
}

function becameFlesh(): CourseLesson {
  return {
    slug: 'became-flesh',
    title: 'The Word was made flesh',
    aim: 'See factum est agree with Verbum, and plenum take the genitive.',
    practices: ['caro factum est, the Word was made flesh', 'plenum gratiæ et veritatis, full of grace and truth'],
    passage: { reference: 'John 1:14', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'Full of',
        body: 'caro is the subject form, flesh, beside Verbum. factum est agrees with Verbum, not with caro: the Word was made flesh. plenum agrees with Verbum and takes gratiæ et veritatis, of grace and of truth. caro answers σάρξ.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The Word was made flesh, and dwelt among us. Say that half of the verse.',
        lines: [
          { form: 'Et Verbum caro factum est', sound: 'et VER-boom KAH-roh FAHK-toom est', gloss: 'And the Word was made flesh', href: '/lexicon/L0001' },
          { form: 'et habitavit in nobis', sound: 'et ah-bee-TAH-veet in NOH-bees', gloss: 'and dwelt among us' },
        ],
      },
      {
        title: 'The words',
        body: 'factum est is neuter, with Verbum. caro stays in the subject form. It does not become the object form carnem.',
        lines: [
          { form: 'caro', sound: 'KAH-roh', gloss: 'flesh', note: 'Subject form.', href: '/lexicon/L0002' },
          { form: 'factum est', sound: 'FAHK-toom est', gloss: 'was made', note: 'Agrees with Verbum.' },
          { form: 'gloriam', sound: 'GLOH-ree-ahm', gloss: 'glory', href: '/lexicon/L0034' },
          { form: 'ejus', sound: 'EH-yoos', gloss: 'his, of him' },
        ],
      },
      {
        title: 'Full of grace and truth',
        body: 'plenum matches Verbum. The fullness is named in the genitive: of grace and of truth. gratiæ has the ts of ti, then the eh of æ.',
        lines: [
          { form: 'vidimus gloriam ejus', sound: 'VEE-dee-moos GLOH-ree-ahm EH-yoos', gloss: 'we have seen his glory' },
          { form: 'unigeniti a Patre', sound: 'oo-nee-GEH-nee-tee ah PAH-treh', gloss: 'of the only-begotten from the Father', href: '/lexicon/L0031' },
          { form: 'plenum gratiæ et veritatis', sound: 'PLEH-noom GRAH-tsee-eh et veh-ree-TAH-tees', gloss: 'full of grace and truth', href: '/lexicon/L0003' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the whole verse in two breaths. First the Word was made flesh. Then the glory, full of grace and truth.',
        lines: [
          { form: 'Verbum caro factum est', sound: 'VER-boom KAH-roh FAHK-toom est', gloss: 'The Word was made flesh' },
          { form: 'plenum gratiæ et veritatis', sound: 'PLEH-noom GRAH-tsee-eh et veh-ree-TAH-tees', gloss: 'full of grace and truth' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word does factum est agree with?', answer: 'Verbum. The Word was made flesh. caro stays in the subject form.' },
      { prompt: 'What does plenum gratiæ et veritatis mean?', answer: 'Full of grace and truth. plenum takes the genitive.' },
      { prompt: 'How do you say the æ in gratiæ?', answer: 'eh. gratiæ is GRAH-tsee-eh. The ts is the ti.' },
    ],
  }
}

function graceUponGrace(): CourseLesson {
  return {
    slug: 'grace-upon-grace',
    title: 'Grace upon grace',
    aim: 'Read quia as because, and pro with the ablative.',
    practices: ['quia prior me erat, because he was before me', 'gratiam pro gratia, grace upon grace'],
    passage: { reference: 'John 1:15–16', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'Because',
        body: 'quia means because. quia prior me erat, because he was before me. prior is used with me. pro with gratia gives gratiam pro gratia, grace for grace. The English of that phrase is grace upon grace.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'John bears witness about him, and cries out. Say the opening, then the claim he cries.',
        lines: [
          { form: 'Joannes testimonium perhibet de ipso', sound: 'yoh-AHN-nehs teh-stee-MOH-nee-oom PER-hee-bet deh EEP-soh', gloss: 'John bears witness about him' },
          { form: 'et clamat dicens', sound: 'et KLAH-maht DEE-chens', gloss: 'and cries, saying', note: 'c before e is ch.' },
        ],
      },
      {
        title: 'The words',
        body: 'The line says factus est, was made. Keep that verb. He who is to come after me was made before me.',
        lines: [
          { form: 'post me venturus est', sound: 'post meh ven-TOO-roos est', gloss: 'is to come after me' },
          { form: 'ante me factus est', sound: 'AHN-teh meh FAHK-toos est', gloss: 'was made before me' },
          { form: 'prior me', sound: 'PREE-or meh', gloss: 'before me' },
        ],
      },
      {
        title: 'Because he was before me',
        body: 'quia gives the reason. pro gratia is grace for grace, and gratia is ablative after pro.',
        lines: [
          { form: 'quia prior me erat', sound: 'KWEE-ah PREE-or meh EH-rat', gloss: 'because he was before me' },
          { form: 'gratiam pro gratia', sound: 'GRAH-tsee-ahm proh GRAH-tsee-ah', gloss: 'grace for grace', note: 'The English of the phrase is grace upon grace.', href: '/lexicon/L0003' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Of his fullness we have all received, and grace for grace. Say verse 16.',
        lines: [
          { form: 'de plenitudine ejus nos omnes accepimus', sound: 'deh pleh-nee-TOO-dee-neh EH-yoos nohs OM-nehs ahk-CHEH-pee-moos', gloss: 'of his fullness we have all received', note: 'c before e is ch.' },
          { form: 'et gratiam pro gratia', sound: 'et GRAH-tsee-ahm proh GRAH-tsee-ah', gloss: 'and grace for grace' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quia mean in quia prior me erat?', answer: 'Because. He was before me.' },
      { prompt: 'What case follows pro in gratiam pro gratia?', answer: 'The ablative: gratia. The phrase is grace for grace, grace upon grace.' },
      { prompt: 'How is ante me factus est glossed?', answer: 'Was made before me. The verb in the line is factus est.' },
    ],
  }
}

function noOneHasSeen(): CourseLesson {
  return {
    slug: 'no-one-has-seen',
    title: 'No one has ever seen God',
    aim: 'See Deum as the object, even though it stands first.',
    practices: ['Deum nemo vidit umquam, no one has ever seen God', 'unigenitus Filius, as this edition writes it'],
    passage: { reference: 'John 1:17–18', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'The object stands first',
        body: 'Deum is the object form of Deus, and it stands first. nemo is the subject: no one. vidit is has seen. This edition says unigenitus Filius, the only-begotten Son. est is is. erat was was.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The law was given through Moses. Grace and truth came through Jesus Christ. The second verb is singular, facta est, as the text writes it.',
        lines: [
          { form: 'lex per Moysen data est', sound: 'leks per MOH-ee-sen DAH-tah est', gloss: 'the law was given through Moses', href: '/lexicon/L0017' },
          { form: 'gratia et veritas per Jesum Christum facta est', sound: 'GRAH-tsee-ah et VEH-ree-tahs per YEH-soom KREE-stoom FAHK-tah est', gloss: 'grace and truth came through Jesus Christ', note: 'facta est is singular, as the line writes it.', href: '/lexicon/L0018' },
        ],
      },
      {
        title: 'The words',
        body: 'Deum is the object. nemo is no one, the subject. vidit is has seen. umquam is ever.',
        lines: [
          { form: 'Deum', sound: 'DEH-oom', gloss: 'God', note: 'Object form, and it stands first.', href: '/lexicon/L0020' },
          { form: 'nemo', sound: 'NEH-moh', gloss: 'no one', note: 'The subject.' },
          { form: 'vidit', sound: 'VEE-deet', gloss: 'has seen' },
          { form: 'umquam', sound: 'OOM-kwahm', gloss: 'ever' },
        ],
      },
      {
        title: 'No one has seen God',
        body: 'The only-begotten Son, who is in the bosom of the Father, has made him known. est is the present: is. The Son is the one who has made him known.',
        lines: [
          { form: 'unigenitus Filius', sound: 'oo-nee-GEH-nee-toos FEE-lee-oos', gloss: 'the only-begotten Son', href: '/lexicon/L0032' },
          { form: 'qui est in sinu Patris', sound: 'kwee est in SEE-noo PAH-trees', gloss: 'who is in the bosom of the Father', note: 'est is is. erat was was.', href: '/lexicon/L0031' },
          { form: 'ipse enarravit', sound: 'EEP-seh eh-nar-RAH-veet', gloss: 'he has made him known' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say verse 18. God is the object, and no one is the subject, whatever the order.',
        lines: [
          { form: 'Deum nemo vidit umquam', sound: 'DEH-oom NEH-moh VEE-deet OOM-kwahm', gloss: 'No one has ever seen God' },
        ],
      },
    ],
    checks: [
      { prompt: 'In Deum nemo vidit umquam, which word is the object?', answer: 'Deum. It is the object form, and it stands first.' },
      { prompt: 'Which word is the subject?', answer: 'nemo, no one.' },
      { prompt: 'What does this edition call the one who is in the bosom of the Father?', answer: 'unigenitus Filius, the only-begotten Son.' },
    ],
  }
}

function whoAreYou(): CourseLesson {
  return {
    slug: 'who-are-you',
    title: 'Who are you?',
    aim: 'Hear es as you are, and sum as I am.',
    practices: ['Tu quis es?, Who are you?', 'Non sum ego Christus, I am not the Christ'],
    passage: { reference: 'John 1:19–23', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'es and sum',
        body: 'es is you are. sum is I am. Both are from the same verb as erat. Latin has no article, so Christus names the role by itself. Christus answers Χριστός.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The priests and Levites ask one question. Say it.',
        lines: [
          { form: 'Tu quis es?', sound: 'too kwees ehs', gloss: 'Who are you?' },
        ],
      },
      {
        title: 'The words',
        body: 'sum is I am. es is you are. The answers are short on purpose.',
        lines: [
          { form: 'sum', sound: 'soom', gloss: 'I am' },
          { form: 'es', sound: 'ehs', gloss: 'you are' },
          { form: 'Christus', sound: 'KREE-stoos', gloss: 'the Christ', note: 'ch is k. No article.', href: '/lexicon/L0021' },
          { form: 'Elias es tu?', sound: 'eh-LEE-ahs ehs too', gloss: 'Are you Elijah?' },
          { form: 'Propheta es tu?', sound: 'proh-FEH-tah ehs too', gloss: 'Are you the Prophet?' },
        ],
      },
      {
        title: 'I am not the Christ',
        body: 'He confessed and did not deny. The sentence is Non sum ego Christus. I am the voice of one crying in the wilderness.',
        lines: [
          { form: 'Non sum ego Christus', sound: 'non soom EH-goh KREE-stoos', gloss: 'I am not the Christ' },
          { form: 'Ego vox clamantis in deserto', sound: 'EH-goh vohks klah-MAHN-tees in deh-SER-toh', gloss: 'I am the voice of one crying in the wilderness' },
          { form: 'Dirigite viam Domini', sound: 'dee-REE-jee-teh VEE-ahm DOH-mee-nee', gloss: 'Make straight the way of the Lord', note: 'g before i is j. A command to more than one.', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Ask the question, then give his answer. Who are you? I am not the Christ.',
        lines: [
          { form: 'Tu quis es?', sound: 'too kwees ehs', gloss: 'Who are you?' },
          { form: 'Non sum ego Christus', sound: 'non soom EH-goh KREE-stoos', gloss: 'I am not the Christ' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does es mean, and what does sum mean?', answer: 'es is you are. sum is I am. Both belong to the verb behind erat.' },
      { prompt: 'How does Latin name the Christ without an article?', answer: 'The noun itself: Non sum ego Christus.' },
      { prompt: 'What does Dirigite viam Domini mean?', answer: 'Make straight the way of the Lord. Dirigite is a command to more than one, and the g is soft.' },
    ],
  }
}

function iBaptize(): CourseLesson {
  return {
    slug: 'i-baptize',
    title: 'I baptize with water',
    aim: 'Hear the person in the ending: baptizo, I baptize, and baptizas, you baptize.',
    practices: ['baptizo and baptizas', 'in aqua, with water'],
    passage: { reference: 'John 1:24–28', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'The ending shows the person',
        body: 'baptizo is I baptize. baptizas is you baptize. The ending tells you who. in aqua is ablative, in water, and the English of this line is with water. The place in this text is Bethania. z is dz, as in the alphabet.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'They ask why he baptizes, if he is not the Christ, nor Elijah, nor the prophet. Say the question.',
        lines: [
          { form: 'Quid ergo baptizas?', sound: 'kweed ER-goh bahp-TEE-dzahs', gloss: 'Why then do you baptize?', href: '/lexicon/L0025' },
        ],
      },
      {
        title: 'The words',
        body: 'The o ending is I. The s ending is you. in aqua is with water.',
        lines: [
          { form: 'baptizo', sound: 'BAHP-tee-dzoh', gloss: 'I baptize', note: 'z is dz.' },
          { form: 'baptizas', sound: 'bahp-TEE-dzahs', gloss: 'you baptize' },
          { form: 'in aqua', sound: 'in AH-kwah', gloss: 'with water', note: 'Ablative. The English of the line is with water.' },
          { form: 'nescitis', sound: 'neh-SHEE-tees', gloss: 'you do not know', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'I baptize with water',
        body: 'One stands among you whom you do not know. John is not worthy to untie the strap of his sandal. ut solvam is another in order that.',
        lines: [
          { form: 'Ego baptizo in aqua', sound: 'EH-goh BAHP-tee-dzoh in AH-kwah', gloss: 'I baptize with water' },
          { form: 'quem vos nescitis', sound: 'kwem vohs neh-SHEE-tees', gloss: 'whom you do not know' },
          { form: 'non sum dignus ut solvam', sound: 'non soom DEE-nyoos oot SOHL-vahm', gloss: 'I am not worthy to untie', note: 'gn in dignus is ny.' },
          { form: 'ejus corrigiam calceamenti', sound: 'EH-yoos kor-REE-jee-ahm kahl-cheh-ah-MEN-tee', gloss: 'the strap of his sandal', note: 'g before i is j. c before e is ch.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'These things were done in Bethany, beyond the Jordan, where John was baptizing. This text writes Bethania.',
        lines: [
          { form: 'Ego baptizo in aqua', sound: 'EH-goh BAHP-tee-dzoh in AH-kwah', gloss: 'I baptize with water' },
          { form: 'Hæc in Bethania facta sunt trans Jordanem', sound: 'ehk in beh-TAH-nee-ah FAHK-tah soont trahns yor-DAH-nem', gloss: 'These things were done in Bethany beyond the Jordan', note: 'æ is eh. This text writes Bethania.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the difference between baptizo and baptizas?', answer: 'baptizo is I baptize. baptizas is you baptize. The ending shows the person.' },
      { prompt: 'How is in aqua said in English here?', answer: 'With water. aqua is ablative.' },
      { prompt: 'Where does this text place the scene?', answer: 'Bethania, Bethany, beyond the Jordan. Hæc in Bethania facta sunt trans Jordanem.' },
    ],
  }
}

function theLamb(): CourseLesson {
  return {
    slug: 'the-lamb',
    title: 'The Lamb of God',
    aim: 'Read qui tollit as who takes away, the clause that tells which one.',
    practices: ['Ecce agnus Dei, behold the Lamb of God', 'qui tollit peccatum mundi, who takes away the sin of the world'],
    passage: { reference: 'John 1:29–31', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'Who takes away',
        body: 'qui tollit is who takes away. The clause tells which one. agnus is the subject form, the Lamb. Dei is of God. The gn in agnus is ny.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The next day John sees Jesus coming to him and says this. Say the cry.',
        lines: [
          { form: 'Ecce agnus Dei', sound: 'EHT-cheh AH-nyoos DEH-ee', gloss: 'Behold the Lamb of God', note: 'c before e is ch. gn is ny.', href: '/lexicon/L0020' },
          { form: 'ecce qui tollit peccatum mundi', sound: 'EHT-cheh kwee TOL-leet pehk-KAH-toom MOON-dee', gloss: 'behold him who takes away the sin of the world', href: '/lexicon/L0023' },
        ],
      },
      {
        title: 'The words',
        body: 'agnus is the Lamb, subject form. Dei is of God. qui tollit is who takes away.',
        lines: [
          { form: 'agnus', sound: 'AH-nyoos', gloss: 'lamb', note: 'Subject form. gn is ny.' },
          { form: 'Dei', sound: 'DEH-ee', gloss: 'of God' },
          { form: 'qui tollit', sound: 'kwee TOL-leet', gloss: 'who takes away' },
          { form: 'peccatum mundi', sound: 'pehk-KAH-toom MOON-dee', gloss: 'the sin of the world' },
        ],
      },
      {
        title: 'Who takes away',
        body: 'qui tollit names which one: the one who takes away the sin of the world. The next line says a man comes after John who was made before him. venit here is comes.',
        lines: [
          { form: 'Post me venit vir', sound: 'post meh VEH-nit veer', gloss: 'After me comes a man', note: 'venit here is the present, comes.' },
          { form: 'qui ante me factus est', sound: 'kwee AHN-teh meh FAHK-toos est', gloss: 'who was made before me' },
          { form: 'ego nesciebam eum', sound: 'EH-goh neh-shee-EH-bahm EH-oom', gloss: 'I did not know him', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the cry once more. Behold the Lamb of God, who takes away the sin of the world.',
        lines: [
          { form: 'Ecce agnus Dei, ecce qui tollit peccatum mundi.', sound: 'EHT-cheh AH-nyoos DEH-ee, EHT-cheh kwee TOL-leet pehk-KAH-toom MOON-dee', gloss: 'Behold the Lamb of God, behold him who takes away the sin of the world.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does qui tollit mean?', answer: 'Who takes away. The clause tells which one.' },
      { prompt: 'What is the subject form that means lamb, and how is gn said?', answer: 'agnus, AH-nyoos. gn is ny.' },
      { prompt: 'What does ego nesciebam eum mean?', answer: 'I did not know him. sc before i is sh.' },
    ],
  }
}

function theSpirit(): CourseLesson {
  return {
    slug: 'the-spirit',
    title: 'The Spirit remained on him',
    aim: 'Read super with the accusative as upon.',
    practices: ['mansit super eum, remained upon him', 'in Spiritu Sancto, in the Holy Spirit'],
    passage: { reference: 'John 1:32–34', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'Upon him',
        body: 'super with eum is upon him. eum is the object form. mansit is remained. in Spiritu Sancto is ablative, in the Holy Spirit. Spiritus answers πνεῦμα.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'John says he saw the Spirit coming down like a dove from heaven, and it remained upon him. Say the second half.',
        lines: [
          { form: 'descendentem quasi columbam de cælo', sound: 'deh-shen-DEN-tem KWAH-see koh-LOOM-bahm deh CHEH-loh', gloss: 'coming down like a dove from heaven', note: 'sc before e is sh. c before æ is ch.' },
          { form: 'et mansit super eum', sound: 'et MAHN-seet SOO-per EH-oom', gloss: 'and remained upon him' },
        ],
      },
      {
        title: 'The words',
        body: 'Spiritum is the object form, the Spirit he saw. descendentem matches it. de cælo is from heaven.',
        lines: [
          { form: 'Spiritum', sound: 'SPEE-ree-toom', gloss: 'the Spirit', note: 'Object form.', href: '/lexicon/L0015' },
          { form: 'de cælo', sound: 'deh CHEH-loh', gloss: 'from heaven', note: 'æ is eh. c before æ is ch.' },
          { form: 'mansit', sound: 'MAHN-seet', gloss: 'remained' },
          { form: 'super eum', sound: 'SOO-per EH-oom', gloss: 'upon him' },
        ],
      },
      {
        title: 'Upon him',
        body: 'super takes eum, the object form: upon him. The one on whom the Spirit remains is the one who baptizes in the Holy Spirit. Sancto matches Spiritu.',
        lines: [
          { form: 'manentem super eum', sound: 'mah-NEN-tem SOO-per EH-oom', gloss: 'remaining upon him' },
          { form: 'qui baptizat in Spiritu Sancto', sound: 'kwee bahp-TEE-dzaht in SPEE-ree-too SAHNK-toh', gloss: 'who baptizes in the Holy Spirit', href: '/lexicon/L0033' },
          { form: 'hic est Filius Dei', sound: 'eek est FEE-lee-oos DEH-ee', gloss: 'this is the Son of God', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the line you started with. It remained upon him.',
        lines: [
          { form: 'et mansit super eum', sound: 'et MAHN-seet SOO-per EH-oom', gloss: 'and remained upon him' },
          { form: 'hic est Filius Dei', sound: 'eek est FEE-lee-oos DEH-ee', gloss: 'this is the Son of God' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does super eum mean, and why is the form eum?', answer: 'Upon him. super takes the object form.' },
      { prompt: 'What does mansit mean?', answer: 'Remained.' },
      { prompt: 'What case is Spiritu Sancto after in?', answer: 'Ablative: in the Holy Spirit.' },
    ],
  }
}

function comeAndSee(): CourseLesson {
  return {
    slug: 'come-and-see',
    title: 'Come and you will see',
    aim: 'Hear the plural command in Venite and videte.',
    practices: ['Venite et videte, come and see', 'The ending -te, you plural'],
    passage: { reference: 'John 1:35–39', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'A command to both of them',
        body: 'Venite and videte are commands to more than one. The ending -te is you, plural. Two disciples are there. Quid quæritis? is the same plural: what are you seeking?',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'John looks at Jesus walking and says the line you already know. Two of his disciples hear him.',
        lines: [
          { form: 'ex discipulis ejus duo', sound: 'eks dee-SHEE-poo-lees EH-yoos DOO-oh', gloss: 'two of his disciples', note: 'sc before i is sh.' },
          { form: 'Ecce agnus Dei', sound: 'EHT-cheh AH-nyoos DEH-ee', gloss: 'Behold the Lamb of God' },
        ],
      },
      {
        title: 'The words',
        body: 'quæritis is you seek, plural. The æ is eh. habitas is you stay, spoken to one person, Jesus.',
        lines: [
          { form: 'Quid quæritis?', sound: 'kweed KWEH-ree-tees', gloss: 'What are you seeking?', note: 'Plural. æ is eh.' },
          { form: 'ubi habitas?', sound: 'OO-bee HAH-bee-tahs', gloss: 'where are you staying?' },
          { form: 'Venite', sound: 'veh-NEE-teh', gloss: 'come', note: 'A command to more than one.' },
          { form: 'videte', sound: 'vee-DEH-teh', gloss: 'see', note: 'The same plural ending.' },
        ],
      },
      {
        title: 'Come and see',
        body: 'Jesus says Venite et videte to the two of them. They came and saw where he was staying, and they stayed with him that day. The hour was about the tenth. decima has a soft c.',
        lines: [
          { form: 'Venite et videte', sound: 'veh-NEE-teh et vee-DEH-teh', gloss: 'Come and see' },
          { form: 'apud eum manserunt', sound: 'AH-pood EH-oom mahn-SEH-roont', gloss: 'they stayed with him' },
          { form: 'hora autem erat quasi decima', sound: 'OH-rah OW-tem EH-rat KWAH-see DEH-chee-mah', gloss: 'and the hour was about the tenth', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Ask the question, then give the command. What are you seeking? Come and see.',
        lines: [
          { form: 'Quid quæritis?', sound: 'kweed KWEH-ree-tees', gloss: 'What are you seeking?' },
          { form: 'Venite et videte', sound: 'veh-NEE-teh et vee-DEH-teh', gloss: 'Come and see' },
        ],
      },
    ],
    checks: [
      { prompt: 'Venite and videte are spoken to how many?', answer: 'More than one. The two disciples. The ending is -te.' },
      { prompt: 'What does Quid quæritis? mean?', answer: 'What are you seeking? It is plural.' },
      { prompt: 'Why is the c in decima said as ch?', answer: 'c before i is ch. decima is DEH-chee-mah, the tenth.' },
    ],
  }
}

function youShallBeCalled(): CourseLesson {
  return {
    slug: 'you-shall-be-called',
    title: 'You shall be called Cephas',
    aim: 'Hear vocaberis as you shall be called.',
    practices: ['tu vocaberis Cephas, you shall be called Cephas', 'Invenimus, we have found'],
    passage: { reference: 'John 1:40–42', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'You shall be called',
        body: 'vocaberis is you shall be called. Jesus says tu vocaberis Cephas. Invenimus is we have found. Cephas has a soft c, because e follows.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Andrew finds his brother Simon and says they have found the Messiah. Say that claim.',
        lines: [
          { form: 'Invenimus Messiam', sound: 'een-VEH-nee-moos MES-see-ahm', gloss: 'We have found the Messiah' },
          { form: 'quod est interpretatum Christus', sound: 'kwod est in-ter-preh-TAH-toom KREE-stoos', gloss: 'which is translated Christ', href: '/lexicon/L0021' },
        ],
      },
      {
        title: 'The words',
        body: 'Tu es is you are. filius is son. vocaberis is the new form: you shall be called.',
        lines: [
          { form: 'Tu es Simon', sound: 'too ehs SEE-mohn', gloss: 'You are Simon' },
          { form: 'filius Jona', sound: 'FEE-lee-oos YOH-nah', gloss: 'son of Jonah', href: '/lexicon/L0032' },
          { form: 'vocaberis', sound: 'voh-KAH-beh-rees', gloss: 'you shall be called' },
          { form: 'Cephas', sound: 'CHEH-fahs', gloss: 'Cephas', note: 'c before e is ch.' },
          { form: 'Petrus', sound: 'PEH-troos', gloss: 'Peter' },
        ],
      },
      {
        title: 'You shall be called',
        body: 'Jesus looks at him and gives him the name. vocaberis is future: you shall be called. The name is interpreted Peter.',
        lines: [
          { form: 'tu vocaberis Cephas', sound: 'too voh-KAH-beh-rees CHEH-fahs', gloss: 'you shall be called Cephas' },
          { form: 'quod interpretatur Petrus', sound: 'kwod in-ter-preh-TAH-toor PEH-troos', gloss: 'which is interpreted Peter' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say both lines. We have found the Messiah. You shall be called Cephas.',
        lines: [
          { form: 'Invenimus Messiam', sound: 'een-VEH-nee-moos MES-see-ahm', gloss: 'We have found the Messiah' },
          { form: 'tu vocaberis Cephas', sound: 'too voh-KAH-beh-rees CHEH-fahs', gloss: 'you shall be called Cephas' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does vocaberis mean?', answer: 'You shall be called.' },
      { prompt: 'What does Invenimus mean?', answer: 'We have found.' },
      { prompt: 'How is the c in Cephas said?', answer: 'ch, because e follows. CHEH-fahs.' },
    ],
  }
}

function followMe(): CourseLesson {
  return {
    slug: 'follow-me',
    title: 'Follow me',
    aim: 'Read potest with an infinitive as can.',
    practices: ['potest aliquid boni esse, can anything good be', 'Sequere me, follow me'],
    passage: { reference: 'John 1:43–46', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'Can be',
        body: 'potest with an infinitive is can. potest aliquid boni esse: can anything good be. esse is to be. boni is of good, with aliquid. Sequere me is a command to one person. Veni et vide is the same singular command. Venite was the plural.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Jesus finds Philip and says one command, to him alone. Say it.',
        lines: [
          { form: 'Sequere me', sound: 'SEH-kweh-reh meh', gloss: 'Follow me', note: 'A command to one person.' },
        ],
      },
      {
        title: 'The words',
        body: 'Philip is from Bethsaida, the city of Andrew and Peter. Andreæ is of Andrew. The æ is eh.',
        lines: [
          { form: 'in Galilæam', sound: 'in gah-lee-LEH-ahm', gloss: 'into Galilee', note: 'æ is eh.' },
          { form: 'a Bethsaida', sound: 'ah bet-SAH-ee-dah', gloss: 'from Bethsaida' },
          { form: 'civitate Andreæ et Petri', sound: 'chee-vee-TAH-teh ahn-DREH-eh et PEH-tree', gloss: 'the city of Andrew and Peter', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'Can anything good be',
        body: 'Nathanael asks whether anything good can be from Nazareth. potest needs esse, to be. Philip answers with the singular command: come and see.',
        lines: [
          { form: 'potest', sound: 'POH-test', gloss: 'can' },
          { form: 'aliquid boni', sound: 'AH-lee-kweed BOH-nee', gloss: 'anything good', note: 'boni is of good.' },
          { form: 'esse', sound: 'ES-seh', gloss: 'to be' },
          { form: 'Veni et vide', sound: 'VEH-nee et VEE-deh', gloss: 'Come and see', note: 'To one person. Venite was to more than one.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the question, then the answer. Can anything good be from Nazareth? Come and see.',
        lines: [
          { form: 'A Nazareth potest aliquid boni esse?', sound: 'ah NAH-zah-ret POH-test AH-lee-kweed BOH-nee ES-seh', gloss: 'Can anything good be from Nazareth?' },
          { form: 'Veni et vide', sound: 'VEH-nee et VEE-deh', gloss: 'Come and see' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does potest aliquid boni esse mean?', answer: 'Can anything good be. potest takes the infinitive esse.' },
      { prompt: 'Sequere me is a command to how many?', answer: 'One person. Veni et vide is the same. Venite was plural.' },
      { prompt: 'What does A Nazareth mean here?', answer: 'From Nazareth. Philip is answered with Veni et vide.' },
    ],
  }
}

function greaterThings(): CourseLesson {
  return {
    slug: 'greater-things',
    title: 'You will see greater things',
    aim: 'Read majus his as greater than these.',
    practices: ['majus his videbis, you will see greater things than these', 'videbis to one, videbitis to more than one'],
    passage: { reference: 'John 1:47–51', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'Than these',
        body: 'majus is greater, neuter. his is than these. majus his videbis: you will see greater things than these. videbis is you, one person, will see. videbitis is you, more than one, will see.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Jesus sees Nathanael coming and says there is no deceit in him. Say that line.',
        lines: [
          { form: 'Ecce vere Israëlita', sound: 'EHT-cheh VEH-reh ees-rah-eh-LEE-tah', gloss: 'Behold a true Israelite', note: 'c before e is ch.' },
          { form: 'in quo dolus non est', sound: 'in kwoh DOH-loos non est', gloss: 'in whom there is no deceit' },
        ],
      },
      {
        title: 'The words',
        body: 'nosti is you know. sub ficu is under the fig tree. ficu is the form after sub.',
        lines: [
          { form: 'Unde me nosti?', sound: 'OON-deh meh NOH-stee', gloss: 'How do you know me?' },
          { form: 'sub ficu', sound: 'soob FEE-koo', gloss: 'under the fig tree' },
          { form: 'tu es Filius Dei', sound: 'too ehs FEE-lee-oos DEH-ee', gloss: 'you are the Son of God', href: '/lexicon/L0032' },
          { form: 'tu es rex Israël', sound: 'too ehs reks ees-rah-EL', gloss: 'you are the king of Israel' },
        ],
      },
      {
        title: 'Greater than these',
        body: 'Because Jesus said he saw him under the fig tree, Nathanael believes. majus is greater. his is than these. videbis speaks to Nathanael alone. The next line, videbitis, speaks to more than one.',
        lines: [
          { form: 'majus', sound: 'MAH-yoos', gloss: 'greater', note: 'j is y.' },
          { form: 'his', sound: 'ees', gloss: 'than these', note: 'The h is only a light breath.' },
          { form: 'videbis', sound: 'vee-DEH-bees', gloss: 'you will see', note: 'One person.' },
          { form: 'videbitis', sound: 'vee-deh-BEE-tees', gloss: 'you will see', note: 'More than one.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'You will see heaven opened, and the angels of God ascending and descending upon the Son of Man. sc before e is sh. g before e is j.',
        lines: [
          { form: 'majus his videbis', sound: 'MAH-yoos ees vee-DEH-bees', gloss: 'you will see greater things than these' },
          { form: 'videbitis cælum apertum', sound: 'vee-deh-BEE-tees CHEH-loom ah-PER-toom', gloss: 'you will see heaven opened', note: 'c before æ is ch.' },
          { form: 'angelos Dei ascendentes et descendentes', sound: 'AHN-jeh-lohs DEH-ee ah-shen-DEN-tehs et deh-shen-DEN-tehs', gloss: 'the angels of God ascending and descending', note: 'g before e is j. sc before e is sh.', href: '/lexicon/L0036' },
          { form: 'supra Filium hominis', sound: 'SOO-prah FEE-lee-oom HOH-mee-nees', gloss: 'upon the Son of Man', href: '/lexicon/L0032' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does majus his videbis mean?', answer: 'You will see greater things than these. his is than these.' },
      { prompt: 'Who is videbis spoken to, and who is videbitis spoken to?', answer: 'videbis is to one, Nathanael. videbitis is to more than one.' },
      { prompt: 'How do you say the sc in descendentes?', answer: 'sh. deh-shen-DEN-tehs. sc before e is sh.' },
    ],
  }
}

function theWedding(): CourseLesson {
  return {
    slug: 'the-wedding',
    title: 'They have no wine',
    aim: 'Hear mihi and tibi as to me and to you.',
    practices: ['Quid mihi et tibi est, what is that to me and to you', 'Vinum non habent, they have no wine'],
    passage: { reference: 'John 2:1–5', href: john2 },
    status: 'ready',
    notes: [
      {
        title: 'To me and to you',
        body: 'mihi is to me. tibi is to you. Quid mihi et tibi est, mulier: what is that to me and to you, woman? facite is do, a command to the servants, more than one. You already know the ending -te.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'On the third day there was a wedding at Cana of Galilee. tertia has the ts of ti. nuptiæ has the same ts, then the eh of æ.',
        lines: [
          { form: 'die tertia', sound: 'DEE-eh TER-tsee-ah', gloss: 'on the third day', note: 'ti before a vowel is ts.' },
          { form: 'nuptiæ factæ sunt in Cana Galilææ', sound: 'NOOP-tsee-eh FAHK-teh soont in KAH-nah gah-lee-LEH-eh', gloss: 'there was a wedding at Cana of Galilee', note: 'æ is eh.' },
          { form: 'erat mater Jesu ibi', sound: 'EH-rat MAH-ter YEH-soo EE-bee', gloss: 'the mother of Jesus was there' },
        ],
      },
      {
        title: 'The words',
        body: 'When the wine runs short, she says they have no wine. Vinum is the object. non habent denies the fact.',
        lines: [
          { form: 'Vinum non habent', sound: 'VEE-noom non HAH-bent', gloss: 'They have no wine' },
          { form: 'nondum venit hora mea', sound: 'NON-doom VEH-neet OH-rah MEH-ah', gloss: 'My hour has not yet come' },
        ],
      },
      {
        title: 'To me and to you',
        body: 'mihi and tibi are to me and to you. The question is what that is to the two of them. His mother tells the servants to do whatever he says. facite is the plural command.',
        lines: [
          { form: 'mihi', sound: 'MEE-hee', gloss: 'to me' },
          { form: 'tibi', sound: 'TEE-bee', gloss: 'to you' },
          { form: 'Quid mihi et tibi est, mulier?', sound: 'kweed MEE-hee et TEE-bee est MOO-lee-er', gloss: 'What is that to me and to you, woman?' },
          { form: 'Quodcumque dixerit vobis, facite', sound: 'kwod-KOOM-kweh DEEK-seh-reet VOH-bees FAH-chee-teh', gloss: 'Whatever he says to you, do', note: 'facite is a command to more than one. c before i is ch.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say her report, then his question. They have no wine. What is that to me and to you?',
        lines: [
          { form: 'Vinum non habent', sound: 'VEE-noom non HAH-bent', gloss: 'They have no wine' },
          { form: 'Quid mihi et tibi est, mulier?', sound: 'kweed MEE-hee et TEE-bee est MOO-lee-er', gloss: 'What is that to me and to you, woman?' },
        ],
      },
    ],
    checks: [
      { prompt: 'What do mihi and tibi mean?', answer: 'mihi is to me. tibi is to you.' },
      { prompt: 'What does Quid mihi et tibi est, mulier? mean?', answer: 'What is that to me and to you, woman?' },
      { prompt: 'What does Vinum non habent mean?', answer: 'They have no wine.' },
    ],
  }
}

function fillTheJars(): CourseLesson {
  return {
    slug: 'fill-the-jars',
    title: 'Fill the jars',
    aim: 'Hear Implete as fill, and aqua as with water.',
    practices: ['Implete hydrias aqua, fill the jars with water', 'aqua as the ablative, with water'],
    passage: { reference: 'John 2:6–11', href: john2 },
    status: 'ready',
    notes: [
      {
        title: 'With water',
        body: 'Implete is fill, a command to more than one. hydrias is the jars, the object. aqua is with water, ablative. Haurite is draw, and ferte is carry. Both are plural commands. architriclino is to the master of the feast.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Jesus tells the servants to fill the jars with water. Say the command.',
        lines: [
          { form: 'Implete hydrias aqua.', sound: 'eem-PLEH-teh EE-dree-ahs AH-kwah', gloss: 'Fill the jars with water.', note: 'The h in hydrias is only a light breath.' },
        ],
      },
      {
        title: 'The words',
        body: 'Six stone jars were set there for the purification of the Jews, each holding two or three measures. You do not need the measures yet. Hear the command and the ablative.',
        lines: [
          { form: 'hydrias', sound: 'EE-dree-ahs', gloss: 'the jars', note: 'Object form.' },
          { form: 'aqua', sound: 'AH-kwah', gloss: 'with water', note: 'Ablative.' },
          { form: 'Haurite', sound: 'ow-REE-teh', gloss: 'draw', note: 'au is ow. A plural command.' },
          { form: 'ferte', sound: 'FER-teh', gloss: 'carry' },
          { form: 'architriclino', sound: 'ar-kee-tree-KLEE-noh', gloss: 'to the master of the feast', note: 'ch is k.' },
        ],
      },
      {
        title: 'Fill the jars with water',
        body: 'aqua says what they fill the jars with. The master of the feast tastes the water made wine and does not know where it is from. The servants know. sciebat has the sh of sc before i.',
        lines: [
          { form: 'Implete hydrias aqua', sound: 'eem-PLEH-teh EE-dree-ahs AH-kwah', gloss: 'Fill the jars with water' },
          { form: 'Haurite nunc, et ferte architriclino', sound: 'ow-REE-teh noonk, et FER-teh ar-kee-tree-KLEE-noh', gloss: 'Draw now, and carry it to the master of the feast' },
          { form: 'non sciebat unde esset', sound: 'non shee-EH-baht OON-deh ES-set', gloss: 'he did not know where it was from', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'This was the beginning of the signs Jesus did in Cana of Galilee, and he showed his glory. signorum has the ny of gn. initium has the ts of ti.',
        lines: [
          { form: 'Implete hydrias aqua', sound: 'eem-PLEH-teh EE-dree-ahs AH-kwah', gloss: 'Fill the jars with water' },
          { form: 'initium signorum', sound: 'ee-NEE-tsee-oom see-NYOH-room', gloss: 'the beginning of the signs', note: 'ti is ts. gn is ny.' },
          { form: 'manifestavit gloriam suam', sound: 'mah-nee-feh-STAH-veet GLOH-ree-ahm SOO-ahm', gloss: 'he showed his glory', href: '/lexicon/L0034' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Implete hydrias aqua mean?', answer: 'Fill the jars with water. hydrias is the object. aqua is with water.' },
      { prompt: 'What case is aqua here?', answer: 'Ablative. It says what the jars are filled with.' },
      { prompt: 'How do you say the gn in signorum?', answer: 'ny. see-NYOH-room. initium is ee-NEE-tsee-oom, with ts.' },
    ],
  }
}

function myFathersHouse(): CourseLesson {
  return {
    slug: 'my-fathers-house',
    title: "My Father's house",
    aim: 'Read nolite with an infinitive as do not.',
    practices: ['nolite facere, do not make', 'domum patris mei, the house of my Father'],
    passage: { reference: 'John 2:12–17', href: john2 },
    status: 'ready',
    notes: [
      {
        title: 'Do not',
        body: 'nolite with an infinitive is do not. nolite facere, do not make. domum patris mei is the house of my Father. The second domum is a house of trade. Zelus domus tuæ comedit me: zeal for your house has consumed me. domus tuæ is of your house.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The Passover of the Jews was near, and Jesus went up to Jerusalem. Say that, then the command he gives.',
        lines: [
          { form: 'ascendit Jesus Jerosolymam', sound: 'ah-SHEN-deet YEH-soos yeh-roh-SOH-lee-mahm', gloss: 'Jesus went up to Jerusalem', note: 'sc before e is sh.' },
          { form: 'nolite facere domum patris mei', sound: 'noh-LEE-teh FAH-cheh-reh DOH-moom PAH-trees MEH-ee', gloss: 'do not make my Father’s house', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'The words',
        body: 'Auferte is take away, a command to more than one. nolite facere is the new pattern: do not, plus the infinitive. patris mei is of my Father.',
        lines: [
          { form: 'Auferte ista hinc', sound: 'ow-FER-teh EES-tah eenk', gloss: 'Take these away from here', note: 'au is ow.' },
          { form: 'nolite', sound: 'noh-LEE-teh', gloss: 'do not' },
          { form: 'facere', sound: 'FAH-cheh-reh', gloss: 'to make', note: 'c before e is ch.' },
          { form: 'domum patris mei', sound: 'DOH-moom PAH-trees MEH-ee', gloss: 'the house of my Father' },
          { form: 'domum negotiationis', sound: 'DOH-moom neh-goh-tsee-ah-tsee-OH-nees', gloss: 'a house of trade', note: 'Each ti before a vowel is ts.' },
        ],
      },
      {
        title: 'Do not make',
        body: 'nolite facere is do not make. He tells the dove sellers not to make his Father’s house a house of trade. The disciples remember the line about zeal.',
        lines: [
          { form: 'nolite facere', sound: 'noh-LEE-teh FAH-cheh-reh', gloss: 'do not make' },
          { form: 'domum patris mei, domum negotiationis', sound: 'DOH-moom PAH-trees MEH-ee, DOH-moom neh-goh-tsee-ah-tsee-OH-nees', gloss: 'my Father’s house, a house of trade' },
          { form: 'Zelus domus tuæ comedit me', sound: 'DZEH-loos DOH-moos TOO-eh koh-MEH-deet meh', gloss: 'Zeal for your house has consumed me', note: 'z is dz. æ is eh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the command, then the line they remember.',
        lines: [
          { form: 'nolite facere domum patris mei', sound: 'noh-LEE-teh FAH-cheh-reh DOH-moom PAH-trees MEH-ee', gloss: 'do not make the house of my Father' },
          { form: 'Zelus domus tuæ comedit me', sound: 'DZEH-loos DOH-moos TOO-eh koh-MEH-deet meh', gloss: 'Zeal for your house has consumed me' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does nolite facere mean?', answer: 'Do not make. nolite with an infinitive is do not.' },
      { prompt: 'What does domum patris mei mean?', answer: 'The house of my Father. patris mei is of my Father.' },
      { prompt: 'What does Zelus domus tuæ comedit me mean?', answer: 'Zeal for your house has consumed me. domus tuæ is of your house.' },
    ],
  }
}

function destroyThisTemple(): CourseLesson {
  return {
    slug: 'destroy-this-temple',
    title: 'Destroy this temple',
    aim: 'Hear excitabo as I will raise, and excitabis as you will raise.',
    practices: ['excitabo, I will raise', 'excitabis, you will raise'],
    passage: { reference: 'John 2:18–22', href: john2 },
    status: 'ready',
    notes: [
      {
        title: 'I will raise',
        body: 'excitabo is I will raise. excitabis is you will raise. The ending shows the person. He was speaking about the temple of his body. This verse says sermoni, a word spoken, where John 1:1 said Verbum.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'They ask what sign he shows. He answers with a command and a future. Say his answer.',
        lines: [
          { form: 'Solvite templum hoc', sound: 'sohl-VEE-teh TEM-ploom ohk', gloss: 'Destroy this temple' },
          { form: 'et in tribus diebus excitabo illud', sound: 'et in TREE-boos dee-EH-boos eks-chee-TAH-boh EEL-lood', gloss: 'and in three days I will raise it', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'The words',
        body: 'Solvite is a command to more than one. templum hoc is this temple, the object. illud is it. tribus diebus is in three days.',
        lines: [
          { form: 'Solvite', sound: 'sohl-VEE-teh', gloss: 'destroy', note: 'A command to more than one.' },
          { form: 'templum hoc', sound: 'TEM-ploom ohk', gloss: 'this temple' },
          { form: 'excitabo', sound: 'eks-chee-TAH-boh', gloss: 'I will raise' },
          { form: 'illud', sound: 'EEL-lood', gloss: 'it' },
        ],
      },
      {
        title: 'You will raise',
        body: 'The Jews turn the verb back to him. excitabis is you will raise. ædificatum est agrees with templum: this temple was built. He was speaking about the temple of his body.',
        lines: [
          { form: 'excitabis', sound: 'eks-chee-TAH-bees', gloss: 'you will raise' },
          { form: 'ædificatum est templum hoc', sound: 'eh-dee-fee-KAH-toom est TEM-ploom ohk', gloss: 'this temple was built', note: 'æ is eh.' },
          { form: 'de templo corporis sui', sound: 'deh TEM-ploh KOR-poh-rees SOO-ee', gloss: 'about the temple of his body' },
        ],
      },
      {
        title: 'Say it again',
        body: 'When he had risen from the dead, the disciples remembered, and they believed the Scripture and the word which Jesus said. sermoni is that spoken word.',
        lines: [
          { form: 'in tribus diebus excitabo illud', sound: 'in TREE-boos dee-EH-boos eks-chee-TAH-boh EEL-lood', gloss: 'in three days I will raise it' },
          { form: 'tu in tribus diebus excitabis illud', sound: 'too in TREE-boos dee-EH-boos eks-chee-TAH-bees EEL-lood', gloss: 'will you raise it in three days?' },
          { form: 'crediderunt scripturæ et sermoni', sound: 'kreh-dee-DEH-roont skreep-TOO-reh et SER-moh-nee', gloss: 'they believed the Scripture and the word', note: 'sermoni is a word spoken. John 1:1 said Verbum.', href: '/lexicon/L0039' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does excitabo mean?', answer: 'I will raise. Jesus says it about this temple.' },
      { prompt: 'What does excitabis mean, and who says it?', answer: 'You will raise. The Jews say it to Jesus.' },
      { prompt: 'What was he speaking about?', answer: 'The temple of his body. de templo corporis sui. They later believed the word, sermoni.' },
    ],
  }
}

export const johnSceneLessons: CourseLesson[] = [
  allThings(),
  lifeAndLight(),
  aWitness(),
  hisOwn(),
  childrenOfGod(),
  becameFlesh(),
  graceUponGrace(),
  noOneHasSeen(),
  whoAreYou(),
  iBaptize(),
  theLamb(),
  theSpirit(),
  comeAndSee(),
  youShallBeCalled(),
  followMe(),
  greaterThings(),
  theWedding(),
  fillTheJars(),
  myFathersHouse(),
  destroyThisTemple(),
]


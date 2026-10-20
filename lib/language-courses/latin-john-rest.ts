import type { CourseLesson } from './types'
import { samariaLessons } from './latin-john-samaria'
import { poolLessons } from './latin-john-pool'
import { fatherLessons } from './latin-john-father'

const john2 = '/word/read?book=John&chapter=2&translation=VUL'
const john3 = '/word/read?book=John&chapter=3&translation=VUL'

function manyBelieved(): CourseLesson {
  return {
    slug: 'many-believed',
    title: 'Many believed',
    aim: 'Hear crediderunt as they believed, and credebat as he was not entrusting.',
    practices: ['crediderunt, they believed', 'credebat, he was not entrusting'],
    passage: { reference: 'John 2:23–25', href: john2 },
    status: 'ready',
    notes: [
      {
        title: 'One verb, two times',
        body: 'crediderunt is a finished past: they believed. credebat is a past that was going on: he was not entrusting himself to them. The Greek line uses one verb for believe and for entrust, and the Latin does the same.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'At the feast in Jerusalem many believed in his name, seeing the signs he was doing. Say the line.',
        lines: [
          { form: 'multi crediderunt in nomine ejus', sound: 'MOOL-tee kreh-dee-DEH-roont in NOH-mee-neh EH-yoos', gloss: 'many believed in his name' },
          { form: 'videntes signa ejus, quæ faciebat', sound: 'vee-DEN-tehs SEE-nyah EH-yoos, kweh fah-chee-EH-baht', gloss: 'seeing his signs, which he was doing', note: 'gn is ny. c before i is ch. æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'semetipsum is himself. eis is to them. The signs are what they saw. The next line gives the reason he kept himself back.',
        lines: [
          { form: 'signa', sound: 'SEE-nyah', gloss: 'signs', note: 'gn is ny.' },
          { form: 'semetipsum', sound: 'seh-meh-TEEP-soom', gloss: 'himself' },
          { form: 'eis', sound: 'EH-ees', gloss: 'to them' },
          { form: 'nosset', sound: 'NOHS-set', gloss: 'he knew', note: 'The reason: because he himself knew all.' },
        ],
      },
      {
        title: 'Was not entrusting',
        body: 'Verse 23 is finished. They believed. Verse 24 is still going on. Jesus was not entrusting himself to them. credebat is that ongoing past of the same verb.',
        lines: [
          { form: 'crediderunt', sound: 'kreh-dee-DEH-roont', gloss: 'they believed' },
          { form: 'non credebat semetipsum eis', sound: 'non kreh-DEH-baht seh-meh-TEEP-soom EH-ees', gloss: 'he was not entrusting himself to them' },
        ],
      },
      {
        title: 'Say it again',
        body: 'He had no need that anyone should bear witness about a man, for he himself knew what was in man. sciebat has the sh of sc before i.',
        lines: [
          { form: 'Ipse autem Jesus non credebat semetipsum eis', sound: 'EEP-seh OW-tem YEH-soos non kreh-DEH-baht seh-meh-TEEP-soom EH-ees', gloss: 'But Jesus himself was not entrusting himself to them' },
          { form: 'ipse enim sciebat quid esset in homine', sound: 'EEP-seh EH-neem shee-EH-baht kweed EHS-set in HOH-mee-neh', gloss: 'for he himself knew what was in man', note: 'sc before i is sh.', href: '/lexicon/L0037' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the difference between crediderunt and credebat?', answer: 'crediderunt is they believed, a finished past. credebat is he was entrusting, a past that was going on.' },
      { prompt: 'What does non credebat semetipsum eis mean?', answer: 'He was not entrusting himself to them.' },
      { prompt: 'How do you say the gn in signa, and the sc in sciebat?', answer: 'signa is SEE-nyah. sciebat is shee-EH-baht.' },
    ],
  }
}

function bornAnew(): CourseLesson {
  return {
    slug: 'born-anew',
    title: 'Born again',
    aim: 'Hear nisi quis renatus fuerit as unless one is born again.',
    practices: ['renatus fuerit, is born', 'renatus matches quis'],
    passage: { reference: 'John 3:1–3', href: john3 },
    status: 'ready',
    notes: [
      {
        title: 'Again',
        body: 'denuo says again. The Greek word in this saying can also mean from above. This Latin line chooses again. renatus matches quis, so the one who is born is the subject.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'A man of the Pharisees, Nicodemus, a ruler of the Jews, came to Jesus by night. Say his words.',
        lines: [
          { form: 'Erat autem homo ex pharisæis', sound: 'EH-rat OW-tem HOH-moh eks fah-ree-SEH-ees', gloss: 'There was a man of the Pharisees', note: 'æ is eh.', href: '/lexicon/L0037' },
          { form: 'scimus quia a Deo venisti magister', sound: 'SHEE-moos KWEE-ah ah DEH-oh veh-NEES-tee mah-JEE-ster', gloss: 'we know that you have come from God, a teacher', note: 'sc before i is sh. g before i is j.', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'The words',
        body: 'princeps is a ruler. The c before e is ch. nocte is by night. signa is signs, and gn is ny.',
        lines: [
          { form: 'princeps Judæorum', sound: 'PREEN-cheps yoo-deh-OH-room', gloss: 'a ruler of the Jews', note: 'c before e is ch.' },
          { form: 'nocte', sound: 'NOHK-teh', gloss: 'by night' },
          { form: 'signa', sound: 'SEE-nyah', gloss: 'signs', note: 'gn is ny.' },
          { form: 'nisi fuerit Deus cum eo', sound: 'NEE-see FOO-eh-reet DEH-oos koom EH-oh', gloss: 'unless God is with him', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'Unless one is born',
        body: 'nisi sets the condition. renatus fuerit is has been born. With denuo the line says unless one is born again, he cannot see the kingdom of God.',
        lines: [
          { form: 'nisi quis renatus fuerit denuo', sound: 'NEE-see kwees reh-NAH-toos FOO-eh-reet DEH-noo-oh', gloss: 'unless one is born again' },
          { form: 'non potest videre regnum Dei', sound: 'non POH-test vee-DEH-reh REH-nyoom DEH-ee', gloss: 'he cannot see the kingdom of God', note: 'gn is ny.', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the amen line. The birth is the condition of seeing the kingdom.',
        lines: [
          { form: 'Amen, amen dico tibi', sound: 'AH-men, AH-men DEE-koh TEE-bee', gloss: 'Amen, amen, I say to you' },
          { form: 'nisi quis renatus fuerit denuo, non potest videre regnum Dei', sound: 'NEE-see kwees reh-NAH-toos FOO-eh-reet DEH-noo-oh, non POH-test vee-DEH-reh REH-nyoom DEH-ee', gloss: 'unless one is born again, he cannot see the kingdom of God' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does nisi quis renatus fuerit denuo mean?', answer: 'Unless one is born again.' },
      { prompt: 'Which word does renatus match?', answer: 'quis. Both are the subject form.' },
      { prompt: 'What does denuo say in this line?', answer: 'Again. The Latin chooses again.' },
    ],
  }
}

function bornOfWater(): CourseLesson {
  return {
    slug: 'born-of-water',
    title: 'Born of water and the Spirit',
    aim: 'Hear nasci as to be born, and renasci as to be born again.',
    practices: ['nasci, to be born', 'renasci, to be born again'],
    passage: { reference: 'John 3:4–5', href: john3 },
    status: 'ready',
    notes: [
      {
        title: 'To be born',
        body: 'nasci is to be born. renasci is to be born again. The ending is the to-form, and the sense is to be born, not to bear. sc before i is sh in both.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Nicodemus asks how a man can be born when he is old. Say the question.',
        lines: [
          { form: 'Quomodo potest homo nasci, cum sit senex?', sound: 'KWOH-moh-doh POH-test HOH-moh NAH-shee, koom seet SEH-neks', gloss: 'How can a man be born, when he is old?', note: 'sci is sh.', href: '/lexicon/L0037' },
        ],
      },
      {
        title: 'The words',
        body: 'The second question expects no. Can he enter his mother a second time and be born again? ex aqua et Spiritu Sancto is from water and the Holy Spirit. Spiritu is the from-form.',
        lines: [
          { form: 'in ventrem matris suæ', sound: 'in VEN-trem MAH-trees SOO-eh', gloss: 'into his mother’s womb', note: 'æ is eh.' },
          { form: 'renasci', sound: 'reh-NAH-shee', gloss: 'to be born again', note: 'sci is sh.' },
          { form: 'ex aqua', sound: 'eks AH-kwah', gloss: 'from water' },
          { form: 'Spiritu Sancto', sound: 'SPEE-ree-too SAHNK-toh', gloss: 'the Holy Spirit', note: 'Spiritu is the from-form.', href: '/lexicon/L0015' },
        ],
      },
      {
        title: 'nasci',
        body: 'nasci is to be born. Jesus takes the same birth and names its source: unless one is born of water and the Spirit, he cannot enter the kingdom of God.',
        lines: [
          { form: 'nasci', sound: 'NAH-shee', gloss: 'to be born' },
          { form: 'renatus fuerit ex aqua, et Spiritu Sancto', sound: 'reh-NAH-toos FOO-eh-reet eks AH-kwah, et SPEE-ree-too SAHNK-toh', gloss: 'is born of water and the Holy Spirit', href: '/lexicon/L0033' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the answer. The to-form in the question is nasci. The answer returns to renatus fuerit.',
        lines: [
          { form: 'numquid potest in ventrem matris suæ iterato introire et renasci?', sound: 'NOOM-kweed POH-test in VEN-trem MAH-trees SOO-eh ee-teh-RAH-toh in-troh-EE-reh et reh-NAH-shee', gloss: 'can he enter his mother’s womb a second time and be born again?' },
          { form: 'non potest introire in regnum Dei', sound: 'non POH-test in-troh-EE-reh in REH-nyoom DEH-ee', gloss: 'he cannot enter the kingdom of God', note: 'gn is ny.', href: '/lexicon/L0020' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does nasci mean?', answer: 'To be born. The sense is to be born, and sci is sh: NAH-shee.' },
      { prompt: 'What does renasci add?', answer: 'Again. To be born again.' },
      { prompt: 'What form is Spiritu in ex aqua, et Spiritu Sancto?', answer: 'The from-form. From water and the Holy Spirit. Sancto matches Spiritu.' },
    ],
  }
}

function theWindBlows(): CourseLesson {
  return {
    slug: 'the-wind-blows',
    title: 'The wind blows',
    aim: 'Hear unde veniat as an indirect question: where it comes from.',
    practices: ['nescis unde veniat, you do not know where it comes from', 'quo vadat, where it goes'],
    passage: { reference: 'John 3:6–8', href: john3 },
    status: 'ready',
    notes: [
      {
        title: 'Wind and Spirit',
        body: 'spiritus is wind and Spirit, one word, as in the Greek. What is born of the flesh is flesh, and what is born of the Spirit is spirit. The new point is the question inside nescis.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'What is born of the flesh is flesh, and what is born of the Spirit is spirit. Say the pair.',
        lines: [
          { form: 'Quod natum est ex carne, caro est', sound: 'kwod NAH-toom est eks KAR-neh, KAH-roh est', gloss: 'What is born of the flesh is flesh', href: '/lexicon/L0002' },
          { form: 'quod natum est ex spiritu, spiritus est', sound: 'kwod NAH-toom est eks SPEE-ree-too, SPEE-ree-toos est', gloss: 'what is born of the Spirit is spirit', href: '/lexicon/L0015' },
        ],
      },
      {
        title: 'The words',
        body: 'oportet vos nasci denuo is you must be born again. nasci is the to-form you already have. The wind blows where it wills, and you hear its voice.',
        lines: [
          { form: 'oportet vos nasci denuo', sound: 'oh-POR-tet vohs NAH-shee DEH-noo-oh', gloss: 'you must be born again', note: 'sci is sh.' },
          { form: 'Spiritus ubi vult spirat', sound: 'SPEE-ree-toos OO-bee voolt SPEE-raht', gloss: 'The wind blows where it wills', href: '/lexicon/L0015' },
          { form: 'vocem ejus audis', sound: 'VOH-chem EH-yoos OW-dees', gloss: 'you hear its voice', note: 'c before e is ch.' },
        ],
      },
      {
        title: 'Where it comes from',
        body: 'nescis introduces a question. unde veniat is where it comes from. quo vadat is where it goes. veniat and vadat are subjunctive, because they sit inside you do not know.',
        lines: [
          { form: 'nescis unde veniat', sound: 'NEH-shees OON-deh VEH-nee-aht', gloss: 'you do not know where it comes from', note: 'sc before i is sh.' },
          { form: 'aut quo vadat', sound: 'owt kwoh VAH-daht', gloss: 'or where it goes' },
        ],
      },
      {
        title: 'Say it again',
        body: 'So is everyone who is born of the Spirit. Say the whole picture of the wind.',
        lines: [
          { form: 'sed nescis unde veniat, aut quo vadat', sound: 'sed NEH-shees OON-deh VEH-nee-aht, owt kwoh VAH-daht', gloss: 'but you do not know where it comes from, or where it goes' },
          { form: 'sic est omnis qui natus est ex spiritu', sound: 'seek est OM-nees kwee NAH-toos est eks SPEE-ree-too', gloss: 'so is everyone who is born of the Spirit' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why are veniat and vadat subjunctive?', answer: 'They sit inside nescis. You do not know where it comes from, or where it goes.' },
      { prompt: 'What does unde veniat mean?', answer: 'Where it comes from.' },
      { prompt: 'What two senses does spiritus carry in this line?', answer: 'Wind and Spirit. It is one word.' },
    ],
  }
}

function ifITellYou(): CourseLesson {
  return {
    slug: 'if-i-tell-you',
    title: 'If I tell you heavenly things',
    aim: 'Hear dixero as if I tell, and credetis as will you believe.',
    practices: ['dixero, if I tell', 'credetis, will you believe'],
    passage: { reference: 'John 3:9–12', href: john3 },
    status: 'ready',
    notes: [
      {
        title: 'If I tell you',
        body: 'dixero looks ahead to the telling being done: if I tell you. credetis is the future question: will you believe? cælestia keeps a plain t, because sti stands in the word. The c before æ is ch.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Nicodemus asks how these things can happen. Jesus answers that he is the teacher of Israel, and he does not know these things. Say that answer.',
        lines: [
          { form: 'Quomodo possunt hæc fieri?', sound: 'KWOH-moh-doh POHS-soont ek FEE-eh-ree', gloss: 'How can these things happen?' },
          { form: 'Tu es magister in Israël, et hæc ignoras?', sound: 'too ehs mah-JEE-ster in ees-rah-EL, et ek ee-NYOH-rahs', gloss: 'You are the teacher of Israel, and you do not know these things?', note: 'g before i is j. gn is ny.' },
        ],
      },
      {
        title: 'The words',
        body: 'We speak what we know, and we bear witness to what we have seen, and you do not receive our witness. accipitis has t-ch, because cc stands before i.',
        lines: [
          { form: 'quod scimus loquimur', sound: 'kwod SHEE-moos LOH-kwee-moor', gloss: 'what we know, we speak', note: 'sc before i is sh.' },
          { form: 'quod vidimus testamur', sound: 'kwod VEE-dee-moos teh-STAH-moor', gloss: 'what we have seen, we bear witness to' },
          { form: 'non accipitis', sound: 'non aht-CHEE-pee-tees', gloss: 'you do not receive', note: 'cc before i is t-ch.' },
        ],
      },
      {
        title: 'Will you believe',
        body: 'The if-clause looks to the telling as done. dixero is if I tell. The question is future: credetis, will you believe?',
        lines: [
          { form: 'si dixero vobis cælestia', sound: 'see DEEK-seh-roh VOH-bees cheh-LEH-stee-ah', gloss: 'if I tell you heavenly things', note: 'c before æ is ch. sti keeps t.' },
          { form: 'credetis', sound: 'kreh-DEH-tees', gloss: 'will you believe' },
        ],
      },
      {
        title: 'Say it again',
        body: 'If I have told you earthly things and you do not believe, how will you believe if I tell you heavenly things?',
        lines: [
          { form: 'Si terrena dixi vobis, et non creditis', sound: 'see ter-REH-nah DEEK-see VOH-bees, et non KREH-dee-tees', gloss: 'If I have told you earthly things, and you do not believe' },
          { form: 'quomodo, si dixero vobis cælestia, credetis?', sound: 'KWOH-moh-doh, see DEEK-seh-roh VOH-bees cheh-LEH-stee-ah, kreh-DEH-tees', gloss: 'how, if I tell you heavenly things, will you believe?' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does dixero mean in si dixero vobis cælestia?', answer: 'If I tell you. The telling is looked at as done.' },
      { prompt: 'What does credetis ask?', answer: 'Will you believe?' },
      { prompt: 'Why is the t in cælestia plain, and the c like ch?', answer: 'sti keeps a plain t. c before æ is ch. cheh-LEH-stee-ah.' },
    ],
  }
}

function liftedUp(): CourseLesson {
  return {
    slug: 'lifted-up',
    title: 'The Son of Man must be lifted up',
    aim: 'Hear exaltari oportet as must be lifted up.',
    practices: ['exaltari, to be lifted up', 'Filium hominis is the one who must be lifted up'],
    passage: { reference: 'John 3:13–15', href: john3 },
    status: 'ready',
    notes: [
      {
        title: 'Must be lifted up',
        body: 'exaltari is to be lifted up. oportet is it is necessary. Filium hominis is the one who must be lifted up. The line says who is in heaven, qui est in cælo.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'No one has gone up into heaven except the one who came down from heaven, the Son of Man, who is in heaven. Say the line.',
        lines: [
          { form: 'nemo ascendit in cælum', sound: 'NEH-moh ah-SHEN-deet in CHEH-loom', gloss: 'no one has gone up into heaven', note: 'sc before e is sh. c before æ is ch.' },
          { form: 'nisi qui descendit de cælo', sound: 'NEE-see kwee deh-SHEN-deet deh CHEH-loh', gloss: 'except the one who came down from heaven' },
          { form: 'Filius hominis, qui est in cælo', sound: 'FEE-lee-oos HOH-mee-nees, kwee est in CHEH-loh', gloss: 'the Son of Man, who is in heaven', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'The words',
        body: 'Moses lifted up the serpent in the wilderness. in cælum is into heaven. de cælo is from heaven. in cælo is in heaven.',
        lines: [
          { form: 'Moyses exaltavit serpentem', sound: 'MOH-ee-sehs eks-ahl-TAH-veet ser-PEN-tem', gloss: 'Moses lifted up the serpent' },
          { form: 'in deserto', sound: 'in deh-SER-toh', gloss: 'in the wilderness' },
          { form: 'in cælum', sound: 'in CHEH-loom', gloss: 'into heaven' },
          { form: 'in cælo', sound: 'in CHEH-loh', gloss: 'in heaven' },
        ],
      },
      {
        title: 'Must be lifted up',
        body: 'exaltavit is he lifted up, a finished past. exaltari is to be lifted up. oportet with that to-form says the Son of Man must be lifted up.',
        lines: [
          { form: 'exaltavit', sound: 'eks-ahl-TAH-veet', gloss: 'he lifted up' },
          { form: 'exaltari oportet Filium hominis', sound: 'eks-ahl-TAH-ree oh-POR-tet FEE-lee-oom HOH-mee-nees', gloss: 'the Son of Man must be lifted up', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'Say it again',
        body: 'The purpose follows. Everyone who believes in him may not perish, but have eternal life.',
        lines: [
          { form: 'ita exaltari oportet Filium hominis', sound: 'EE-tah eks-ahl-TAH-ree oh-POR-tet FEE-lee-oom HOH-mee-nees', gloss: 'so must the Son of Man be lifted up' },
          { form: 'ut omnis qui credit in ipsum, non pereat, sed habeat vitam æternam', sound: 'oot OM-nees kwee KREH-deet in EEP-soom, non PEH-reh-aht, sed HAH-beh-aht VEE-tahm eh-TER-nahm', gloss: 'that everyone who believes in him may not perish, but have eternal life', note: 'æ is eh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does exaltari oportet mean?', answer: 'Must be lifted up. exaltari is to be lifted up.' },
      { prompt: 'Who must be lifted up?', answer: 'The Son of Man. Filium hominis.' },
      { prompt: 'What is the difference between in cælum and in cælo?', answer: 'in cælum is into heaven. in cælo is in heaven. c before æ is ch.' },
    ],
  }
}

function godSoLoved(): CourseLesson {
  return {
    slug: 'god-so-loved',
    title: 'God so loved the world',
    aim: 'Hear sic ut daret as so loved that he gave.',
    practices: ['sic dilexit ut daret, so loved that he gave', 'daret tells the result'],
    passage: { reference: 'John 3:16–18', href: john3 },
    status: 'ready',
    notes: [
      {
        title: 'So that he gave',
        body: 'sic with ut tells the result. God so loved the world that he gave his only-begotten Son. daret is the result. dilexit answers the Greek word for loved.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'God so loved the world that he gave his only-begotten Son. Say the line.',
        lines: [
          { form: 'Sic enim Deus dilexit mundum', sound: 'seek EH-neem DEH-oos dee-LEK-seet MOON-doom', gloss: 'For God so loved the world', href: '/lexicon/L0020' },
          { form: 'ut Filium suum unigenitum daret', sound: 'oot FEE-lee-oom SOO-oom oo-nee-GEH-nee-toom DAH-ret', gloss: 'that he gave his only-begotten Son', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'The words',
        body: 'The second ut tells the purpose of the gift: that everyone who believes in him may not perish, but have eternal life. God did not send the Son to judge the world.',
        lines: [
          { form: 'ut omnis qui credit in eum', sound: 'oot OM-nees kwee KREH-deet in EH-oom', gloss: 'that everyone who believes in him' },
          { form: 'non pereat, sed habeat vitam æternam', sound: 'non PEH-reh-aht, sed HAH-beh-aht VEE-tahm eh-TER-nahm', gloss: 'may not perish, but have eternal life' },
          { form: 'ut judicet mundum', sound: 'oot YOO-dee-chet MOON-doom', gloss: 'that he might judge the world', note: 'c before e is ch.' },
          { form: 'ut salvetur mundus per ipsum', sound: 'oot sahl-VEH-toor MOON-doos per EEP-soom', gloss: 'that the world might be saved through him' },
        ],
      },
      {
        title: 'That he gave',
        body: 'dilexit is the main verb: he loved. sic ut daret is the result of that love: that he gave. daret is not a second main verb.',
        lines: [
          { form: 'dilexit', sound: 'dee-LEK-seet', gloss: 'he loved' },
          { form: 'ut Filium suum unigenitum daret', sound: 'oot FEE-lee-oom SOO-oom oo-nee-GEH-nee-toom DAH-ret', gloss: 'that he gave his only-begotten Son' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Whoever believes in him is not judged. Whoever does not believe has already been judged. Say the pair, then return to the gift.',
        lines: [
          { form: 'Qui credit in eum, non judicatur', sound: 'kwee KREH-deet in EH-oom, non yoo-dee-KAH-toor', gloss: 'Whoever believes in him is not judged' },
          { form: 'qui autem non credit, jam judicatus est', sound: 'kwee OW-tem non KREH-deet, yahm yoo-dee-KAH-toos est', gloss: 'but whoever does not believe has already been judged' },
          { form: 'ut Filium suum unigenitum daret', sound: 'oot FEE-lee-oom SOO-oom oo-nee-GEH-nee-toom DAH-ret', gloss: 'that he gave his only-begotten Son' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does sic ut daret tell you?', answer: 'The result. God so loved the world that he gave his Son.' },
      { prompt: 'Which word is the main verb in Sic enim Deus dilexit mundum?', answer: 'dilexit. He loved. daret is the result inside ut.' },
      { prompt: 'How do you say judicet?', answer: 'YOO-dee-chet. c before e is ch. That he might judge.' },
    ],
  }
}

function lovedTheDarkness(): CourseLesson {
  return {
    slug: 'loved-the-darkness',
    title: 'They loved the darkness',
    aim: 'Hear magis quam as more than.',
    practices: ['magis tenebras quam lucem, the darkness more than the light'],
    passage: { reference: 'John 3:19–21', href: john3 },
    status: 'ready',
    notes: [
      {
        title: 'More than the light',
        body: 'magis quam is more than. The judgment is this: the light came into the world, and people loved the darkness more than the light. Their works were evil.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'This is the judgment: the light came into the world, and people loved the darkness more than the light. Say it.',
        lines: [
          { form: 'Hoc est autem judicium', sound: 'ohk est OW-tem yoo-DEE-chee-oom', gloss: 'And this is the judgment', note: 'c before i is ch, not ts.' },
          { form: 'quia lux venit in mundum', sound: 'KWEE-ah looks VEH-neet in MOON-doom', gloss: 'that the light came into the world' },
          { form: 'dilexerunt homines magis tenebras quam lucem', sound: 'dee-lek-SEH-roont HOH-mee-nehs MAH-jees TEH-neh-brahs kwahm LOO-chem', gloss: 'people loved the darkness more than the light', note: 'g before i is j. c before e is ch.', href: '/lexicon/L0037' },
        ],
      },
      {
        title: 'The words',
        body: 'Whoever does evil hates the light. Whoever does the truth comes to the light. veritatem is truth, the object.',
        lines: [
          { form: 'qui male agit', sound: 'kwee MAH-leh AH-jeet', gloss: 'whoever does evil', note: 'g before i is j.' },
          { form: 'odit lucem', sound: 'OH-deet LOO-chem', gloss: 'hates the light' },
          { form: 'facit veritatem', sound: 'FAH-cheet veh-ree-TAH-tem', gloss: 'does the truth', note: 'c before i is ch.', href: '/lexicon/L0018' },
          { form: 'in Deo sunt facta', sound: 'in DEH-oh soont FAHK-tah', gloss: 'have been done in God', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'More than',
        body: 'magis quam is more than. They loved the darkness more than the light. magis is more. quam is than. tenebras and lucem are the two objects.',
        lines: [
          { form: 'magis tenebras quam lucem', sound: 'MAH-jees TEH-neh-brahs kwahm LOO-chem', gloss: 'the darkness more than the light', note: 'g before i is j. c before e is ch.' },
          { form: 'erant enim eorum mala opera', sound: 'EH-rahnt EH-neem eh-OH-room MAH-lah OH-peh-rah', gloss: 'for their works were evil' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the comparison, then the two lines about his works.',
        lines: [
          { form: 'dilexerunt homines magis tenebras quam lucem', sound: 'dee-lek-SEH-roont HOH-mee-nehs MAH-jees TEH-neh-brahs kwahm LOO-chem', gloss: 'people loved the darkness more than the light' },
          { form: 'ut non arguantur opera ejus', sound: 'oot non ar-goo-AHN-toor OH-peh-rah EH-yoos', gloss: 'so that his works may not be exposed' },
          { form: 'ut manifestentur opera ejus', sound: 'oot mah-nee-feh-STEN-toor OH-peh-rah EH-yoos', gloss: 'so that his works may be made plain' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does magis tenebras quam lucem mean?', answer: 'The darkness more than the light. magis is more. quam is than.' },
      { prompt: 'What did people love more?', answer: 'The darkness more than the light. dilexerunt homines magis tenebras quam lucem.' },
      { prompt: 'How do you say magis and lucem?', answer: 'MAH-jees, more. LOO-chem, the light. g before i is j, and c before e is ch.' },
    ],
  }
}

export const johnRestLessons: CourseLesson[] = [
  manyBelieved(),
  bornAnew(),
  bornOfWater(),
  theWindBlows(),
  ifITellYou(),
  liftedUp(),
  godSoLoved(),
  lovedTheDarkness(),
  ...samariaLessons,
  ...poolLessons,
  ...fatherLessons,
]

// John 10–21, after the John 6–9 lessons in latin-john-end.ts
const john10 = '/word/read?book=John&chapter=10&translation=VUL'
const john11 = '/word/read?book=John&chapter=11&translation=VUL'
const john12 = '/word/read?book=John&chapter=12&translation=VUL'
const john13 = '/word/read?book=John&chapter=13&translation=VUL'
const john14 = '/word/read?book=John&chapter=14&translation=VUL'
const john15 = '/word/read?book=John&chapter=15&translation=VUL'
const john16 = '/word/read?book=John&chapter=16&translation=VUL'
const john17 = '/word/read?book=John&chapter=17&translation=VUL'
const john18 = '/word/read?book=John&chapter=18&translation=VUL'
const john19 = '/word/read?book=John&chapter=19&translation=VUL'
const john20 = '/word/read?book=John&chapter=20&translation=VUL'
const john21 = '/word/read?book=John&chapter=21&translation=VUL'

function throughTheDoor(): CourseLesson {
  return {
    slug: 'through-the-door',
    title: 'Through the door',
    aim: 'Hear per ostium as through the door.',
    practices: ['per ostium, through the door', 'ille fur est et latro, that one is a thief and a robber'],
    passage: { reference: 'John 10:1–3', href: john10 },
    status: 'ready',
    notes: [
      {
        title: 'Through',
        body: 'per takes the object form. ostium is the door, so per ostium is through the door. Allen and Greenough place per with the accusative. The one who enters by the door is the shepherd of the sheep.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Amen, amen, I say to you. Say the one who does not enter through the door into the fold of the sheep.',
        lines: [
          { form: 'Amen, amen dico vobis', sound: 'AH-men, AH-men DEE-koh VOH-bees', gloss: 'Amen, amen, I say to you' },
          { form: 'qui non intrat per ostium in ovile ovium', sound: 'kwee non EEN-traht per OHS-tee-oom een OH-vee-leh OH-vee-oom', gloss: 'who does not enter through the door into the fold of the sheep' },
        ],
      },
      {
        title: 'The words',
        body: 'aliunde is from somewhere else. fur is a thief. latro is a robber. vocem is the voice.',
        lines: [
          { form: 'aliunde', sound: 'ah-lee-OON-deh', gloss: 'from somewhere else' },
          { form: 'fur', sound: 'foor', gloss: 'a thief' },
          { form: 'latro', sound: 'LAH-troh', gloss: 'a robber' },
          { form: 'vocem ejus', sound: 'VOH-chem EH-yoos', gloss: 'his voice', note: 'c before e is ch.' },
        ],
      },
      {
        title: 'Through the door',
        body: 'The shepherd is the one who enters through the door. The doorkeeper opens to him, and the sheep hear his voice.',
        lines: [
          { form: 'Qui autem intrat per ostium, pastor est ovium', sound: 'kwee OW-tem EEN-traht per OHS-tee-oom, PAHS-tor est OH-vee-oom', gloss: 'But he who enters through the door is the shepherd of the sheep' },
          { form: 'Huic ostiarius aperit, et oves vocem ejus audiunt', sound: 'HOO-eek ohs-tee-AH-ree-oos ah-PEH-reet, et OH-vehs VOH-chem EH-yoos OW-dee-oont', gloss: 'To this one the doorkeeper opens, and the sheep hear his voice' },
        ],
      },
      {
        title: 'Say it again',
        body: 'The other way is to climb up from somewhere else. He calls his own sheep by name and leads them out.',
        lines: [
          { form: 'sed ascendit aliunde, ille fur est et latro', sound: 'sed ah-SHEN-deet ah-lee-OON-deh, EEL-leh foor est et LAH-troh', gloss: 'but climbs up from somewhere else, that one is a thief and a robber' },
          { form: 'et proprias ovas vocat nominatim, et educit eas', sound: 'et PROH-pree-ahs OH-vahs VOH-kaht noh-MEE-nah-teem, et eh-DOO-cheet EH-ahs', gloss: 'and he calls his own sheep by name, and leads them out', note: 'c before i is ch.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does per ostium mean?', answer: 'Through the door. per takes the object form.' },
      { prompt: 'What does ille fur est et latro mean?', answer: 'That one is a thief and a robber.' },
      { prompt: 'How do you say vocem and educit?', answer: 'VOH-chem. c before e is ch. eh-DOO-cheet. The u is long. c before i is ch.' },
    ],
  }
}

function theyKnowHisVoice(): CourseLesson {
  return {
    slug: 'they-know-his-voice',
    title: 'They know his voice',
    aim: 'Hear quid loqueretur as what he was saying.',
    practices: ['quia sciunt vocem ejus, because they know his voice', 'quid loqueretur eis, what he was saying to them'],
    passage: { reference: 'John 10:4–6', href: john10 },
    status: 'ready',
    notes: [
      {
        title: 'What he was saying',
        body: 'quia sciunt states a fact, and sciunt stays in the indicative. quid loqueretur is an indirect question, so the verb moves into the subjunctive. Bennett sets the indirect question in the subjunctive.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When he has put out his own sheep, he goes before them, and the sheep follow him, because they know his voice.',
        lines: [
          { form: 'Et cum proprias oves emiserit, ante eas vadit', sound: 'et koom PROH-pree-ahs OH-vehs eh-MEE-seh-reet, AHN-teh EH-ahs VAH-deet', gloss: 'And when he has put forth his own sheep, he goes before them' },
          { form: 'et oves illum sequuntur, quia sciunt vocem ejus', sound: 'et OH-vehs EEL-loom seh-KWOON-toor, KWEE-ah SHEE-oont VOH-chem EH-yoos', gloss: 'and the sheep follow him, because they know his voice', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'alienum is a stranger. fugiunt is they flee. noverunt is they know, a finished past.',
        lines: [
          { form: 'Alienum autem non sequuntur', sound: 'ah-LEE-eh-noom OW-tem non seh-KWOON-toor', gloss: 'A stranger they do not follow' },
          { form: 'sed fugiunt ab eo', sound: 'sed FOO-jee-oont ahb EH-oh', gloss: 'but they flee from him' },
          { form: 'quia non noverunt vocem alienorum', sound: 'KWEE-ah non noh-VEH-roont VOH-chem ah-lee-eh-NOH-room', gloss: 'because they do not know the voice of strangers' },
        ],
      },
      {
        title: 'What he was saying',
        body: 'quid loqueretur asks what he was saying. The question word puts the verb in the subjunctive. They did not know it.',
        lines: [
          { form: 'Hoc proverbium dixit eis Jesus', sound: 'hok proh-VER-bee-oom DEEK-seet EH-ees YEH-soos', gloss: 'This proverb Jesus spoke to them' },
          { form: 'illi autem non cognoverunt quid loqueretur eis', sound: 'EEL-lee OW-tem non koh-nyoh-VEH-roont kweed loh-kweh-REH-toor EH-ees', gloss: 'but they did not know what he was saying to them', note: 'gn is ny.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quid loqueretur eis mean?', answer: 'What he was saying to them. The indirect question takes the subjunctive.' },
      { prompt: 'What does quia sciunt vocem ejus mean?', answer: 'Because they know his voice. sciunt stays indicative.' },
      { prompt: 'How do you say sciunt and cognoverunt?', answer: 'SHEE-oont. sc before i is sh. koh-nyoh-VEH-roont. gn is ny.' },
    ],
  }
}

function iAmTheDoor(): CourseLesson {
  return {
    slug: 'i-am-the-door',
    title: 'I am the door',
    aim: 'Hear si quis introierit, salvabitur as if anyone enters, he will be saved.',
    practices: ['ego sum ostium ovium, I am the door of the sheep', 'si quis introierit, salvabitur, if anyone enters, he will be saved'],
    passage: { reference: 'John 10:7–9', href: john10 },
    status: 'ready',
    notes: [
      {
        title: 'If anyone enters',
        body: 'introierit is the future perfect: he has entered, looking on from the future. salvabitur is the simple future: he will be saved. Allen and Greenough put the future perfect in the si clause when the entering is complete before the saving.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Jesus said to them again, Amen, amen, I say to you, that I am the door of the sheep.',
        lines: [
          { form: 'Dixit ergo eis iterum Jesus', sound: 'DEEK-seet ER-goh EH-ees EE-teh-room YEH-soos', gloss: 'So Jesus said to them again' },
          { form: 'Amen, amen dico vobis, quia ego sum ostium ovium', sound: 'AH-men, AH-men DEE-koh VOH-bees, KWEE-ah EH-goh soom OHS-tee-oom OH-vee-oom', gloss: 'Amen, amen, I say to you, that I am the door of the sheep' },
        ],
      },
      {
        title: 'The words',
        body: 'fures are thieves. latrones are robbers. The sheep did not hear them.',
        lines: [
          { form: 'Omnes quotquot venerunt, fures sunt, et latrones', sound: 'OM-nehs KWOT-kwot veh-NEH-roont, FOO-rehs soont, et LAH-troh-nehs', gloss: 'All, as many as have come, are thieves and robbers' },
          { form: 'et non audierunt eos oves', sound: 'et non ow-dee-EH-roont EH-ohs OH-vehs', gloss: 'and the sheep did not hear them' },
        ],
      },
      {
        title: 'If anyone enters',
        body: 'introierit looks to the entering as finished. salvabitur, ingredietur, and egredietur are what follows. He will find pasture.',
        lines: [
          { form: 'Ego sum ostium', sound: 'EH-goh soom OHS-tee-oom', gloss: 'I am the door' },
          { form: 'Per me si quis introierit, salvabitur', sound: 'per meh see kwees een-troh-EE-eh-reet, sahl-VAH-bee-toor', gloss: 'If anyone enters through me, he will be saved' },
          { form: 'et ingredietur, et egredietur, et pascua inveniet', sound: 'et een-greh-dee-EH-toor, et eh-greh-dee-EH-toor, et PAHS-koo-ah een-veh-NEE-et', gloss: 'and he will go in, and go out, and find pasture' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the door, then the entering.',
        lines: [
          { form: 'Ego sum ostium. Per me si quis introierit, salvabitur', sound: 'EH-goh soom OHS-tee-oom. per meh see kwees een-troh-EE-eh-reet, sahl-VAH-bee-toor', gloss: 'I am the door. If anyone enters through me, he will be saved' },
          { form: 'et pascua inveniet', sound: 'et PAHS-koo-ah een-veh-NEE-et', gloss: 'and he will find pasture' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does si quis introierit, salvabitur mean?', answer: 'If anyone enters, he will be saved. introierit is future perfect. salvabitur is future.' },
      { prompt: 'What does ego sum ostium ovium mean?', answer: 'I am the door of the sheep.' },
      { prompt: 'How do you say introierit and pascua?', answer: 'een-troh-EE-eh-reet. PAHS-koo-ah.' },
    ],
  }
}

function theGoodShepherd(): CourseLesson {
  return {
    slug: 'the-good-shepherd',
    title: 'The good shepherd',
    aim: 'Hear ut vitam habeant as that they may have life.',
    practices: ['ut vitam habeant, that they may have life', 'animam suam dat pro ovibus suis, lays down his life for his sheep'],
    passage: { reference: 'John 10:10–13', href: john10 },
    status: 'ready',
    notes: [
      {
        title: 'That they may have life',
        body: 'ut with the subjunctive states the purpose. Ego veni ut vitam habeant is I came that they may have life. Bennett treats this ut as purpose. pro ovibus is for the sheep.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The thief comes only to steal, and kill, and destroy. Say why he himself came.',
        lines: [
          { form: 'Fur non venit nisi ut furetur, et mactet, et perdat', sound: 'foor non VEH-neet NEE-see oot foo-REH-toor, et MAHK-tet, et PER-daht', gloss: 'The thief does not come except to steal, and kill, and destroy' },
          { form: 'Ego veni ut vitam habeant, et abundantius habeant', sound: 'EH-goh VEH-nee oot VEE-tahm HAH-beh-ahnt, et ah-boon-DAHN-tsee-oos HAH-beh-ahnt', gloss: 'I came that they may have life, and have it more abundantly' },
        ],
      },
      {
        title: 'The words',
        body: 'pastor bonus is the good shepherd. anima is life. pro ovibus suis is for his sheep.',
        lines: [
          { form: 'Ego sum pastor bonus', sound: 'EH-goh soom PAHS-tor BOH-noos', gloss: 'I am the good shepherd' },
          { form: 'Bonus pastor animam suam dat pro ovibus suis', sound: 'BOH-noos PAHS-tor AH-nee-mahm SOO-ahm daht proh OH-vee-boos SOO-ees', gloss: 'The good shepherd lays down his life for his sheep', href: '/lexicon/L0016' },
        ],
      },
      {
        title: 'That they may have life',
        body: 'The hireling sees the wolf coming, leaves the sheep, and flees. The sheep are not his.',
        lines: [
          { form: 'Mercenarius autem, et qui non est pastor', sound: 'mer-cheh-NAH-ree-oos OW-tem, et kwee non est PAHS-tor', gloss: 'But the hireling, and he who is not the shepherd' },
          { form: 'cujus non sunt oves propriæ, videt lupum venientem, et dimittit oves, et fugit', sound: 'KOO-yoos non soont OH-vehs PROH-pree-eh, VEE-det LOO-poom veh-nee-EN-tem, et dee-MEET-teet OH-vehs, et FOO-jeet', gloss: 'whose own the sheep are not, sees the wolf coming, and leaves the sheep, and flees', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'The hireling flees because he is a hireling. The sheep do not belong to his care.',
        lines: [
          { form: 'mercenarius autem fugit, quia mercenarius est', sound: 'mer-cheh-NAH-ree-oos OW-tem FOO-jeet, KWEE-ah mer-cheh-NAH-ree-oos est', gloss: 'but the hireling flees, because he is a hireling' },
          { form: 'et non pertinet ad eum de ovibus', sound: 'et non PER-tee-net ahd EH-oom deh OH-vee-boos', gloss: 'and he has no concern for the sheep' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut vitam habeant mean?', answer: 'That they may have life. ut with the subjunctive gives the purpose.' },
      { prompt: 'What does animam suam dat pro ovibus suis mean?', answer: 'He lays down his life for his sheep.' },
      { prompt: 'How do you say abundantius and propriæ?', answer: 'ah-boon-DAHN-tsee-oos. ti before a vowel is ts. PROH-pree-eh. æ is eh.' },
    ],
  }
}

function iKnowMine(): CourseLesson {
  return {
    slug: 'i-know-mine',
    title: 'I know mine',
    aim: 'Hear unum ovile et unus pastor as one fold and one shepherd.',
    practices: ['cognosco meas, I know mine', 'fiet unum ovile et unus pastor, there will be one fold and one shepherd'],
    passage: { reference: 'John 10:14–16', href: john10 },
    status: 'ready',
    notes: [
      {
        title: 'One fold',
        body: 'unum matches ovile, a neuter noun, so the form is neuter. unus matches pastor, a masculine noun, so the form is masculine. meas and meæ match the sheep, which are feminine. Allen and Greenough make the adjective agree in gender with its noun.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'I am the good shepherd, and I know mine, and mine know me.',
        lines: [
          { form: 'Ego sum pastor bonus', sound: 'EH-goh soom PAHS-tor BOH-noos', gloss: 'I am the good shepherd' },
          { form: 'et cognosco meas, et cognoscunt me meæ', sound: 'et koh-NYOHS-koh MEH-ahs, et koh-NYOHS-koont meh MEH-eh', gloss: 'and I know mine, and mine know me', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'The Father knows him, and he knows the Father. He lays down his life for his sheep. He has other sheep, from another fold.',
        lines: [
          { form: 'Sicut novit me Pater, et ego agnosco Patrem', sound: 'SEE-koot NOH-veet meh PAH-ter, et EH-goh ah-NYOHS-koh PAH-trem', gloss: 'As the Father knows me, and I know the Father', note: 'gn is ny.', href: '/lexicon/L0031' },
          { form: 'et animam meam pono pro ovibus meis', sound: 'et AH-nee-mahm MEH-ahm POH-noh proh OH-vee-boos MEH-ees', gloss: 'and I lay down my life for my sheep', href: '/lexicon/L0016' },
          { form: 'Et alias oves habeo, quæ non sunt ex hoc ovili', sound: 'et AH-lee-ahs OH-vehs HAH-beh-oh, kweh non soont eks hok OH-vee-lee', gloss: 'And other sheep I have, which are not of this fold' },
        ],
      },
      {
        title: 'One fold',
        body: 'unum goes with ovile. unus goes with pastor. The fold is one, and the shepherd is one.',
        lines: [
          { form: 'et vocem meam audient', sound: 'et VOH-chem MEH-ahm ow-DEE-ent', gloss: 'and they will hear my voice' },
          { form: 'et fiet unum ovile et unus pastor', sound: 'et FEE-et OO-noom OH-vee-leh et OO-noos PAHS-tor', gloss: 'and there will be one fold and one shepherd' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Those other sheep he must bring. They will hear his voice.',
        lines: [
          { form: 'et illas oportet me adducere', sound: 'et EEL-lahs oh-POR-tet meh ahd-DOO-cheh-reh', gloss: 'and those I must bring' },
          { form: 'et fiet unum ovile et unus pastor', sound: 'et FEE-et OO-noom OH-vee-leh et OO-noos PAHS-tor', gloss: 'and there will be one fold and one shepherd' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does unum ovile et unus pastor mean?', answer: 'One fold and one shepherd. unum matches ovile. unus matches pastor.' },
      { prompt: 'What does cognosco meas mean?', answer: 'I know mine. meas is feminine, matching the sheep.' },
      { prompt: 'How do you say meæ and agnosco?', answer: 'MEH-eh. æ is eh. ah-NYOHS-koh. gn is ny.' },
    ],
  }
}

function powerToLayItDown(): CourseLesson {
  return {
    slug: 'power-to-lay-it-down',
    title: 'Power to lay it down',
    aim: 'Hear potestatem habeo ponendi eam as I have power to lay it down.',
    practices: ['ponendi eam, of laying it down', 'sumendi eam, of taking it up'],
    passage: { reference: 'John 10:17–18', href: john10 },
    status: 'ready',
    notes: [
      {
        title: 'Of laying it down',
        body: 'ponendi and sumendi are gerunds, and the genitive follows potestatem. potestatem habeo ponendi eam is I have power of laying it down. Allen and Greenough put this genitive of the gerund with a noun of power.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'For this the Father loves him: he lays down his life, that he may take it again.',
        lines: [
          { form: 'Propterea me diligit Pater', sound: 'prop-TEH-reh-ah meh DEE-lee-jeet PAH-ter', gloss: 'Therefore the Father loves me', href: '/lexicon/L0031' },
          { form: 'quia ego pono animam meam, ut iterum sumam eam', sound: 'KWEE-ah EH-goh POH-noh AH-nee-mahm MEH-ahm, oot EE-teh-room SOO-mahm EH-ahm', gloss: 'because I lay down my life, that I may take it again', href: '/lexicon/L0016' },
        ],
      },
      {
        title: 'The words',
        body: 'No one takes it from him. He lays it down of himself. a meipso is from myself.',
        lines: [
          { form: 'Nemo tollit eam a me', sound: 'NEH-moh TOL-leet EH-ahm ah meh', gloss: 'No one takes it from me' },
          { form: 'sed ego pono eam a meipso', sound: 'sed EH-goh POH-noh EH-ahm ah meh-EEP-soh', gloss: 'but I lay it down of myself' },
        ],
      },
      {
        title: 'Of laying it down',
        body: 'ponendi is of laying down. sumendi is of taking up. Both are genitive gerunds after potestatem.',
        lines: [
          { form: 'potestatem habeo ponendi eam', sound: 'poh-TEHS-tah-tem HAH-beh-oh poh-NEN-dee EH-ahm', gloss: 'I have power to lay it down' },
          { form: 'et potestatem habeo iterum sumendi eam', sound: 'et poh-TEHS-tah-tem HAH-beh-oh EE-teh-room soo-MEN-dee EH-ahm', gloss: 'and I have power to take it up again' },
        ],
      },
      {
        title: 'Say it again',
        body: 'This command he received from his Father.',
        lines: [
          { form: 'Hoc mandatum accepi a Patre meo', sound: 'hok mahn-DAH-toom aht-CHEH-pee ah PAH-treh MEH-oh', gloss: 'This command I received from my Father', note: 'cc before e is t-ch.', href: '/lexicon/L0031' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does potestatem habeo ponendi eam mean?', answer: 'I have power to lay it down. ponendi is the genitive of the gerund.' },
      { prompt: 'What does ut iterum sumam eam mean?', answer: 'That I may take it again.' },
      { prompt: 'How do you say accepi?', answer: 'aht-CHEH-pee. cc before e is t-ch.' },
    ],
  }
}

function canADemon(): CourseLesson {
  return {
    slug: 'can-a-demon',
    title: 'Can a demon open the eyes of the blind?',
    aim: 'Hear numquid dæmonium potest as can a demon?',
    practices: ['numquid dæmonium potest, can a demon?', 'propter sermones hos, because of these words'],
    passage: { reference: 'John 10:19–21', href: john10 },
    status: 'ready',
    notes: [
      {
        title: 'Can a demon',
        body: 'numquid leans toward no. The question looks for the answer that a demon cannot open the eyes of the blind. c before æ in cæcorum is ch.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'A division arose again among the Jews because of these words.',
        lines: [
          { form: 'Dissensio iterum facta est inter Judæos propter sermones hos', sound: 'dees-SEN-see-oh EE-teh-room FAHK-tah est EEN-ter yoo-DEH-ohs PROP-ter SER-moh-nehs hohs', gloss: 'A division arose again among the Jews because of these words', note: 'æ is eh.', href: '/lexicon/L0039' },
        ],
      },
      {
        title: 'The words',
        body: 'Many said he has a demon and is mad. Why do you listen to him?',
        lines: [
          { form: 'Dæmonium habet, et insanit', sound: 'deh-MOH-nee-oom HAH-bet, et EEN-sah-neet', gloss: 'He has a demon, and is mad', note: 'æ is eh.' },
          { form: 'quid eum auditis?', sound: 'kweed EH-oom OW-dee-tees?', gloss: 'why do you listen to him?' },
        ],
      },
      {
        title: 'Can a demon',
        body: 'numquid puts the weight on no. These words are not those of one who has a demon.',
        lines: [
          { form: 'Hæc verba non sunt dæmonium habentis', sound: 'hek VER-bah non soont deh-MOH-nee-oom hah-BEN-tees', gloss: 'These words are not of one having a demon', note: 'æ is eh.' },
          { form: 'numquid dæmonium potest cæcorum oculos aperire?', sound: 'NOOM-kweed deh-MOH-nee-oom POH-test cheh-KOH-room OH-koo-lohs ah-peh-REE-reh?', gloss: 'Can a demon open the eyes of the blind?', note: 'c before æ is ch, and æ is eh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the question aloud.',
        lines: [
          { form: 'numquid dæmonium potest cæcorum oculos aperire?', sound: 'NOOM-kweed deh-MOH-nee-oom POH-test cheh-KOH-room OH-koo-lohs ah-peh-REE-reh?', gloss: 'Can a demon open the eyes of the blind?' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does numquid dæmonium potest cæcorum oculos aperire mean?', answer: 'Can a demon open the eyes of the blind? numquid leans toward no.' },
      { prompt: 'What does propter sermones hos mean?', answer: 'Because of these words.' },
      { prompt: 'How do you say cæcorum and Judæos?', answer: 'cheh-KOH-room. c before æ is ch. yoo-DEH-ohs. æ is eh.' },
    ],
  }
}

function howLong(): CourseLesson {
  return {
    slug: 'how-long',
    title: 'How long',
    aim: 'Hear Quousque animam nostram tollis as How long do you hold our soul in suspense?',
    practices: ['Quousque animam nostram tollis, How long do you hold our soul in suspense', 'si tu es Christus, dic nobis palam, if you are the Christ, tell us openly'],
    passage: { reference: 'John 10:22–24', href: john10 },
    status: 'ready',
    notes: [
      {
        title: 'How long',
        body: 'Quousque asks how long, and the verb tollis stays in the present. The Dedication was taking place in Jerusalem, and it was winter. He was walking in the temple, in the porch of Solomon.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The Dedication took place in Jerusalem, and it was winter.',
        lines: [
          { form: 'Facta sunt autem Encænia in Jerosolymis, et hiems erat', sound: 'FAHK-tah soont OW-tem en-CHEH-nee-ah een yeh-roh-SOH-lee-mees, et HEE-ems EH-raht', gloss: 'Now the Dedication took place in Jerusalem, and it was winter', note: 'æ is eh. c before æ is ch.' },
          { form: 'Et ambulabat Jesus in templo, in porticu Salomonis', sound: 'et ahm-boo-LAH-baht YEH-soos een TEM-ploh, een POR-tee-koo sah-LOH-moh-nees', gloss: 'And Jesus was walking in the temple, in the porch of Solomon' },
        ],
      },
      {
        title: 'The words',
        body: 'The Jews surrounded him. Christus is the Christ. palam is openly.',
        lines: [
          { form: 'Circumdederunt ergo eum Judæi', sound: 'cheer-koom-deh-DEH-roont ER-goh EH-oom yoo-DEH-ee', gloss: 'So the Jews surrounded him', note: 'æ is eh.' },
          { form: 'si tu es Christus, dic nobis palam', sound: 'see too ehs KREE-stoos, deek NOH-bees PAH-lahm', gloss: 'if you are the Christ, tell us openly', href: '/lexicon/L0021' },
        ],
      },
      {
        title: 'How long',
        body: 'Quousque keeps the present. animam nostram is our soul. tollis is you take away, you hold in suspense.',
        lines: [
          { form: 'Quousque animam nostram tollis?', sound: 'kwoh-OOS-kweh AH-nee-mahm NOHS-trahm TOL-lees?', gloss: 'How long do you hold our soul in suspense?', href: '/lexicon/L0016' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the question, then the demand to speak openly.',
        lines: [
          { form: 'Quousque animam nostram tollis? si tu es Christus, dic nobis palam', sound: 'kwoh-OOS-kweh AH-nee-mahm NOHS-trahm TOL-lees? see too ehs KREE-stoos, deek NOH-bees PAH-lahm', gloss: 'How long do you hold our soul in suspense? If you are the Christ, tell us openly' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Quousque animam nostram tollis mean?', answer: 'How long do you hold our soul in suspense? The verb stays in the present.' },
      { prompt: 'What does si tu es Christus, dic nobis palam mean?', answer: 'If you are the Christ, tell us openly.' },
      { prompt: 'How do you say Encænia and Judæi?', answer: 'en-CHEH-nee-ah. c before æ is ch, and æ is eh. yoo-DEH-ee. æ is eh.' },
    ],
  }
}

function mySheepHear(): CourseLesson {
  return {
    slug: 'my-sheep-hear',
    title: 'My sheep hear',
    aim: 'Hear non rapiet as he will not snatch.',
    practices: ['non peribunt in æternum, they will not perish forever', 'non rapiet eas quisquam, no one will snatch them'],
    passage: { reference: 'John 10:25–28', href: john10 },
    status: 'ready',
    notes: [
      {
        title: 'He will not snatch',
        body: 'peribunt and rapiet are future. rapiet is a future in -iet, and the i is stressed, so the t stays t. sitiet is the same pattern. They are not his sheep, and so they do not believe.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'I speak to you, and you do not believe. The works he does in the name of his Father bear witness about him.',
        lines: [
          { form: 'Loquor vobis, et non creditis', sound: 'LOH-kwor VOH-bees, et non KREH-dee-tees', gloss: 'I speak to you, and you do not believe' },
          { form: 'opera quæ ego facio in nomine Patris mei, hæc testimonium perhibent de me', sound: 'OH-peh-rah kweh EH-goh FAH-chee-oh een NOH-mee-neh PAH-trees MEH-ee, hek tehs-tee-MOH-nee-oom PER-hee-bent deh meh', gloss: 'the works which I do in the name of my Father, these bear witness of me', note: 'æ is eh. c before i is ch.', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'The words',
        body: 'You do not believe, because you are not of my sheep. My sheep hear my voice.',
        lines: [
          { form: 'sed vos non creditis, quia non estis ex ovibus meis', sound: 'sed vohs non KREH-dee-tees, KWEE-ah non EHS-tees eks OH-vee-boos MEH-ees', gloss: 'but you do not believe, because you are not of my sheep' },
          { form: 'Oves meæ vocem meam audiunt, et ego cognosco eas, et sequuntur me', sound: 'OH-vehs MEH-eh VOH-chem MEH-ahm OW-dee-oont, et EH-goh koh-NYOHS-koh EH-ahs, et seh-KWOON-toor meh', gloss: 'My sheep hear my voice, and I know them, and they follow me', note: 'æ is eh. gn is ny.' },
        ],
      },
      {
        title: 'He will not snatch',
        body: 'The life is eternal. peribunt is they will perish. rapiet is he will snatch, and the stressed i keeps t.',
        lines: [
          { form: 'et ego vitam æternam do eis', sound: 'et EH-goh VEE-tahm eh-TER-nahm doh EH-ees', gloss: 'and I give them eternal life', note: 'æ is eh.' },
          { form: 'et non peribunt in æternum, et non rapiet eas quisquam de manu mea', sound: 'et non peh-REE-boont een eh-TER-noom, et non rah-PEE-et EH-ahs KWEES-kwahm deh MAH-noo MEH-ah', gloss: 'and they will not perish forever, and no one will snatch them out of my hand', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the future line.',
        lines: [
          { form: 'non peribunt in æternum, et non rapiet eas quisquam', sound: 'non peh-REE-boont een eh-TER-noom, et non rah-PEE-et EH-ahs KWEES-kwahm', gloss: 'they will not perish forever, and no one will snatch them' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does non rapiet eas quisquam mean?', answer: 'No one will snatch them. rapiet is future, and the stressed i keeps t.' },
      { prompt: 'What does non estis ex ovibus meis mean?', answer: 'You are not of my sheep.' },
      { prompt: 'How do you say rapiet and peribunt?', answer: 'rah-PEE-et. The stressed i keeps t. peh-REE-boont.' },
    ],
  }
}

function iAndTheFather(): CourseLesson {
  return {
    slug: 'i-and-the-father',
    title: 'I and the Father',
    aim: 'Hear Ego et Pater unum sumus as I and the Father are one.',
    practices: ['Ego et Pater unum sumus, I and the Father are one', 'nemo potest rapere de manu Patris mei, no one can snatch from the hand of my Father'],
    passage: { reference: 'John 10:29–30', href: john10 },
    status: 'ready',
    notes: [
      {
        title: 'One',
        body: 'unum is neuter singular, one thing, and the verb sumus is plural. The two are one. Allen and Greenough allow a neuter singular predicate with a plural subject when the predicate names one thing. Patris is the of-form of Pater.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'What my Father has given me is greater than all. No one can snatch from my Father hand.',
        lines: [
          { form: 'Pater meus quod dedit mihi, majus omnibus est', sound: 'PAH-ter MEH-oos kwod DEH-deet MEE-hee, MAH-yoos OM-nee-boos est', gloss: 'What my Father has given me is greater than all', href: '/lexicon/L0031' },
          { form: 'et nemo potest rapere de manu Patris mei', sound: 'et NEH-moh POH-test RAH-peh-reh deh MAH-noo PAH-trees MEH-ee', gloss: 'and no one can snatch from the hand of my Father', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'The words',
        body: 'majus is greater. omnibus is than all. rapere is to snatch.',
        lines: [
          { form: 'majus omnibus est', sound: 'MAH-yoos OM-nee-boos est', gloss: 'is greater than all' },
          { form: 'de manu Patris mei', sound: 'deh MAH-noo PAH-trees MEH-ee', gloss: 'from the hand of my Father', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'One',
        body: 'unum is one thing. sumus is we are. The plural subject takes a neuter singular predicate.',
        lines: [
          { form: 'Ego et Pater unum sumus', sound: 'EH-goh et PAH-ter OO-noom SOO-moos', gloss: 'I and the Father are one', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the line aloud.',
        lines: [
          { form: 'Ego et Pater unum sumus', sound: 'EH-goh et PAH-ter OO-noom SOO-moos', gloss: 'I and the Father are one' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Ego et Pater unum sumus mean?', answer: 'I and the Father are one. unum is neuter singular, one thing, with the plural verb.' },
      { prompt: 'What does nemo potest rapere de manu Patris mei mean?', answer: 'No one can snatch from the hand of my Father.' },
      { prompt: 'Which form is Patris?', answer: 'The of-form of Pater. Patris mei is of my Father.' },
    ],
  }
}

function thoughYouAreAMan(): CourseLesson {
  return {
    slug: 'though-you-are-a-man',
    title: 'Though you are a man',
    aim: 'Hear tu homo cum sis as though you are a man.',
    practices: ['tu homo cum sis, though you are a man', 'facis teipsum Deum, you make yourself God'],
    passage: { reference: 'John 10:31–33', href: john10 },
    status: 'ready',
    notes: [
      {
        title: 'Though you are',
        body: 'cum with the subjunctive sis grants the point for the sake of the argument. tu homo cum sis is though you are a man. They were taking up stones so that they might stone him. Allen and Greenough treat this cum as concessive.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The Jews took up stones, so that they might stone him.',
        lines: [
          { form: 'Sustulerunt ergo lapides Judæi, ut lapidarent eum', sound: 'soos-too-LEH-roont ER-goh LAH-pee-dehs yoo-DEH-ee, oot lah-pee-DAH-rent EH-oom', gloss: 'So the Jews took up stones, that they might stone him', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'He had shown them many good works from his Father. For which of those works do they stone him?',
        lines: [
          { form: 'Multa bona opera ostendi vobis ex Patre meo', sound: 'MOOL-tah BOH-nah OH-peh-rah ohs-TEN-dee VOH-bees eks PAH-treh MEH-oh', gloss: 'Many good works I have shown you from my Father', href: '/lexicon/L0031' },
          { form: 'propter quod eorum opus me lapidatis?', sound: 'PROP-ter kwod eh-OH-room OH-poos meh lah-pee-DAH-tees?', gloss: 'for which work of those do you stone me?' },
        ],
      },
      {
        title: 'Though you are',
        body: 'The stoning is for blasphemy, on their account. cum sis is though you are. The predicate Deum is the object form.',
        lines: [
          { form: 'De bono opere non lapidamus te, sed de blasphemia', sound: 'deh BOH-noh OH-peh-reh non lah-pee-DAH-moos teh, sed deh blahs-FEH-mee-ah', gloss: 'For a good work we do not stone you, but for blasphemy' },
          { form: 'quia tu homo cum sis, facis teipsum Deum', sound: 'KWEE-ah too HOH-moh koom sees, FAH-chees teh-EEP-soom DEH-oom', gloss: 'because, though you are a man, you make yourself God', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'Say it again',
        body: 'homo is a man. Deum is God, the object form.',
        lines: [
          { form: 'tu homo cum sis', sound: 'too HOH-moh koom sees', gloss: 'though you are a man', href: '/lexicon/L0037' },
          { form: 'facis teipsum Deum', sound: 'FAH-chees teh-EEP-soom DEH-oom', gloss: 'you make yourself God', href: '/lexicon/L0020' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does tu homo cum sis mean?', answer: 'Though you are a man. cum with the subjunctive is concessive.' },
      { prompt: 'What does facis teipsum Deum mean?', answer: 'You make yourself God.' },
      { prompt: 'How do you say lapidarent and Judæi?', answer: 'lah-pee-DAH-rent. yoo-DEH-ee. æ is eh.' },
    ],
  }
}

function youAreGods(): CourseLesson {
  return {
    slug: 'you-are-gods',
    title: 'You are gods',
    aim: 'Hear illos dixit deos as he called them gods.',
    practices: ['Dii estis, you are gods', 'illos dixit deos, he called them gods'],
    passage: { reference: 'John 10:34–36', href: john10 },
    status: 'ready',
    notes: [
      {
        title: 'He called them gods',
        body: 'dixit takes two object forms here. illos is them, and deos is gods. He called them gods. Dii estis keeps both words in the subject form: you are gods. sermo Dei is the word of God. Lewis and Short record dico with two accusatives in this sense of naming.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Is it not written in your law, I said, You are gods?',
        lines: [
          { form: 'Nonne scriptum est in lege vestra', sound: 'NON-neh SKREEP-toom est een LEH-jeh VEHS-trah', gloss: 'Is it not written in your law', href: '/lexicon/L0017' },
          { form: 'Quia ego dixi: Dii estis?', sound: 'KWEE-ah EH-goh DEEK-see: DEE-ee EHS-tees?', gloss: 'I said: You are gods?' },
        ],
      },
      {
        title: 'The words',
        body: 'If he called them gods, to whom the word of God came, and the Scripture cannot be broken.',
        lines: [
          { form: 'Si illos dixit deos', sound: 'see EEL-lohs DEEK-seet DEH-ohs', gloss: 'If he called them gods' },
          { form: 'ad quos sermo Dei factus est', sound: 'ahd kwohs SER-moh DEH-ee FAHK-toos est', gloss: 'to whom the word of God came', href: '/lexicon/L0039' },
          { form: 'et non potest solvi Scriptura', sound: 'et non POH-test SOL-vee skreep-TOO-rah', gloss: 'and the Scripture cannot be broken' },
        ],
      },
      {
        title: 'He called them gods',
        body: 'The Father sanctified him and sent him into the world. They say he blasphemes because he said, I am the Son of God.',
        lines: [
          { form: 'quem Pater sanctificavit, et misit in mundum', sound: 'kwem PAH-ter sahnk-tee-fee-KAH-veet, et MEE-seet een MOON-doom', gloss: 'whom the Father sanctified and sent into the world', href: '/lexicon/L0031' },
          { form: 'quia dixi: Filius Dei sum', sound: 'KWEE-ah DEEK-see: FEE-lee-oos DEH-ee soom', gloss: 'because I said: I am the Son of God', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say both lines. Dii is the subject form. deos is the object form.',
        lines: [
          { form: 'Dii estis', sound: 'DEE-ee EHS-tees', gloss: 'You are gods' },
          { form: 'Si illos dixit deos, ad quos sermo Dei factus est', sound: 'see EEL-lohs DEEK-seet DEH-ohs, ahd kwohs SER-moh DEH-ee FAHK-toos est', gloss: 'If he called them gods, to whom the word of God came' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does illos dixit deos mean?', answer: 'He called them gods. dixit takes the two object forms.' },
      { prompt: 'What does Dii estis mean?', answer: 'You are gods. Both words are in the subject form.' },
      { prompt: 'How do you say Scriptura and sanctificavit?', answer: 'skreep-TOO-rah. sahnk-tee-fee-KAH-veet.' },
    ],
  }
}

function believeTheWorks(): CourseLesson {
  return {
    slug: 'believe-the-works',
    title: 'Believe the works',
    aim: 'Hear etsi mihi non vultis credere as even if you will not believe me.',
    practices: ['etsi mihi non vultis credere, even if you will not believe me', 'operibus credite, believe the works'],
    passage: { reference: 'John 10:37–39', href: john10 },
    status: 'ready',
    notes: [
      {
        title: 'Even if',
        body: 'etsi takes the indicative here. The unwillingness is granted as a fact, and the command still stands: believe the works. operibus is the means, the where-form used as the thing believed. ut cognoscatis is the purpose, that you may know.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'If I do not do the works of my Father, do not believe me.',
        lines: [
          { form: 'Si non facio opera Patris mei, nolite credere mihi', sound: 'see non FAH-chee-oh OH-peh-rah PAH-trees MEH-ee, noh-LEE-teh KREH-deh-reh MEE-hee', gloss: 'If I do not do the works of my Father, do not believe me', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'The words',
        body: 'nolite credere is do not believe, the plural command. They were seeking to seize him, and he went out from their hands.',
        lines: [
          { form: 'Quærebant ergo eum apprehendere', sound: 'kweh-REH-bahnt ER-goh EH-oom ahp-preh-HEN-deh-reh', gloss: 'They were seeking therefore to seize him', note: 'æ is eh.' },
          { form: 'et exivit de manibus eorum', sound: 'et ek-SEE-veet deh MAH-nee-boos eh-OH-room', gloss: 'and he went out from their hands' },
        ],
      },
      {
        title: 'Even if',
        body: 'etsi grants that they will not believe him. credite is the command. The purpose is that they may know and believe.',
        lines: [
          { form: 'etsi mihi non vultis credere, operibus credite', sound: 'ET-see MEE-hee non VOOL-tees KREH-deh-reh, oh-PEH-ree-boos KREH-dee-teh', gloss: 'even if you will not believe me, believe the works' },
          { form: 'ut cognoscatis, et credatis quia Pater in me est, et ego in Patre', sound: 'oot koh-nyohs-KAH-tees, et kreh-DAH-tees KWEE-ah PAH-ter een meh est, et EH-goh een PAH-treh', gloss: 'that you may know, and believe, that the Father is in me, and I in the Father', note: 'gn is ny.', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the even-if line.',
        lines: [
          { form: 'etsi mihi non vultis credere, operibus credite', sound: 'ET-see MEE-hee non VOOL-tees KREH-deh-reh, oh-PEH-ree-boos KREH-dee-teh', gloss: 'even if you will not believe me, believe the works' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does etsi mihi non vultis credere, operibus credite mean?', answer: 'Even if you will not believe me, believe the works. etsi takes the indicative.' },
      { prompt: 'What does nolite credere mihi mean?', answer: 'Do not believe me.' },
      { prompt: 'How do you say cognoscatis?', answer: 'koh-nyohs-KAH-tees. gn is ny.' },
    ],
  }
}

function acrossTheJordan(): CourseLesson {
  return {
    slug: 'across-the-jordan',
    title: 'Across the Jordan',
    aim: 'Hear quæcumque dixit as whatever he said.',
    practices: ['quæcumque dixit Joannes, whatever John said', 'vera erant, they were true'],
    passage: { reference: 'John 10:40–42', href: john10 },
    status: 'ready',
    notes: [
      {
        title: 'Whatever he said',
        body: 'quæcumque is whatever, and dixit stays indicative. vera matches omnia: the things he said were true. He went away again across the Jordan, to the place where John was baptizing at first.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'He went away again across the Jordan, to that place where John was baptizing at first, and he stayed there.',
        lines: [
          { form: 'Et abiit iterum trans Jordanem', sound: 'et AH-bee-eet EE-teh-room trahns YOR-dah-nem', gloss: 'And he went away again across the Jordan' },
          { form: 'in eum locum ubi erat Joannes baptizans primum, et mansit illic', sound: 'een EH-oom LOH-koom OO-bee EH-raht yoh-AHN-nehs BAHP-tee-dzahns PREE-moom, et MAHN-seet EEL-leek', gloss: 'to that place where John was baptizing at first, and he stayed there' },
        ],
      },
      {
        title: 'The words',
        body: 'Many came to him. John did no sign. signum has gn as ny.',
        lines: [
          { form: 'et multi venerunt ad eum', sound: 'et MOOL-tee veh-NEH-roont ahd EH-oom', gloss: 'and many came to him' },
          { form: 'Quia Joannes quidem signum fecit nullum', sound: 'KWEE-ah yoh-AHN-nehs KWEE-dem SEE-nyoom FEH-cheet NOOL-loom', gloss: 'John indeed did no sign', note: 'gn is ny.' },
        ],
      },
      {
        title: 'Whatever he said',
        body: 'quæcumque gathers everything he said. vera erant says those things were true. Many believed in him.',
        lines: [
          { form: 'Omnia autem quæcumque dixit Joannes de hoc, vera erant', sound: 'OM-nee-ah OW-tem kweh-KOOM-kweh DEEK-seet yoh-AHN-nehs deh hok, VEH-rah EH-rahnt', gloss: 'But all things whatever John said about this one were true', note: 'æ is eh.' },
          { form: 'Et multi crediderunt in eum', sound: 'et MOOL-tee kreh-dee-DEH-roont een EH-oom', gloss: 'And many believed in him' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the line about John.',
        lines: [
          { form: 'Omnia autem quæcumque dixit Joannes de hoc, vera erant', sound: 'OM-nee-ah OW-tem kweh-KOOM-kweh DEEK-seet yoh-AHN-nehs deh hok, VEH-rah EH-rahnt', gloss: 'But all things whatever John said about this one were true' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quæcumque dixit Joannes de hoc, vera erant mean?', answer: 'Whatever John said about this one was true. quæcumque takes the indicative.' },
      { prompt: 'What does signum fecit nullum mean?', answer: 'He did no sign.' },
      { prompt: 'How do you say signum and quæcumque?', answer: 'SEE-nyoom. gn is ny. kweh-KOOM-kweh. æ is eh.' },
    ],
  }
}

function notUntoDeath(): CourseLesson {
  return {
    slug: 'not-unto-death',
    title: 'Not unto death',
    aim: 'Hear non est ad mortem as it is not unto death.',
    practices: ['ad mortem, unto death', 'pro gloria Dei, for the glory of God'],
    passage: { reference: 'John 11:1–4', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'Unto death',
        body: 'ad takes the object form. mortem is death, so ad mortem is unto death. pro takes the from-form. gloria Dei is the glory of God, so pro gloria Dei is for the glory of God. The sickness is for that glory, that the Son of God may be glorified through it.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'A certain man was sick, Lazarus of Bethany, of the village of Mary and her sister Martha.',
        lines: [
          { form: 'Erat autem quidam languens Lazarus a Bethania', sound: 'EH-raht OW-tem KWEE-dahm LAHNG-uens LAH-dzah-roos ah beh-TAH-nee-ah', gloss: 'Now a certain man was sick, Lazarus of Bethany' },
          { form: 'de castello Mariæ et Marthæ sororis ejus', sound: 'deh kahs-TEL-loh MAH-ree-eh et MAHR-teh SOH-roh-rees EH-yoos', gloss: 'of the village of Mary and of Martha her sister', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'Mary was the one who anointed the Lord with ointment and wiped his feet with her hair. The sisters sent to him.',
        lines: [
          { form: 'Maria autem erat quæ unxit Dominum unguento', sound: 'MAH-ree-ah OW-tem EH-raht kweh OONK-seet DOH-mee-noom oon-GWEN-toh', gloss: 'Mary was the one who anointed the Lord with ointment', href: '/lexicon/L0019' },
          { form: 'Domine, ecce quem amas infirmatur', sound: 'DOH-mee-neh, EHT-cheh kwem AH-mahs een-feer-MAH-toor', gloss: 'Lord, behold, he whom you love is sick', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'Unto death',
        body: 'ad mortem names the end the sickness does not have. pro gloria Dei names the end it does have.',
        lines: [
          { form: 'Infirmitas hæc non est ad mortem', sound: 'een-FEER-mee-tahs hek non est ahd MOR-tem', gloss: 'This sickness is not unto death', note: 'æ is eh.' },
          { form: 'sed pro gloria Dei, ut glorificetur Filius Dei per eam', sound: 'sed proh GLOH-ree-ah DEH-ee, oot gloh-ree-fee-CHEH-toor FEE-lee-oos DEH-ee per EH-ahm', gloss: 'but for the glory of God, that the Son of God may be glorified through it', href: '/lexicon/L0034' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the purpose. The Son is glorified through the sickness.',
        lines: [
          { form: 'pro gloria Dei, ut glorificetur Filius Dei per eam', sound: 'proh GLOH-ree-ah DEH-ee, oot gloh-ree-fee-CHEH-toor FEE-lee-oos DEH-ee per EH-ahm', gloss: 'for the glory of God, that the Son of God may be glorified through it' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does non est ad mortem mean?', answer: 'It is not unto death. ad takes the object form.' },
      { prompt: 'What does pro gloria Dei mean?', answer: 'For the glory of God. pro takes the from-form.' },
      { prompt: 'How do you say gloria and Mariæ?', answer: 'GLOH-ree-ah. MAH-ree-eh. æ is eh.' },
    ],
  }
}

function letUsGo(): CourseLesson {
  return {
    slug: 'let-us-go',
    title: 'Let us go',
    aim: 'Hear Eamus as Let us go.',
    practices: ['Eamus in Judæam iterum, Let us go into Judea again', 'duobus diebus, for two days'],
    passage: { reference: 'John 11:5–8', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'Let us go',
        body: 'Eamus is the we-form turned to a wish: let us go. Allen and Greenough call this the hortatory subjunctive. duobus diebus is the from-form used for time within which, or for how long he remained: for two days.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Jesus loved Martha, and her sister Mary, and Lazarus. When he heard that he was sick, he stayed two days in the same place.',
        lines: [
          { form: 'Diligebat autem Jesus Martham, et sororem ejus Mariam, et Lazarum', sound: 'dee-lee-JEH-baht OW-tem YEH-soos MAHR-tahm, et SOH-roh-rem EH-yoos MAH-ree-ahm, et lah-DZAH-room', gloss: 'Now Jesus loved Martha, and her sister Mary, and Lazarus' },
          { form: 'tunc quidem mansit in eodem loco duobus diebus', sound: 'toonk KWEE-dem MAHN-seet een EH-oh-dem LOH-koh DOO-oh-boos DEE-eh-boos', gloss: 'then indeed he stayed in the same place for two days' },
        ],
      },
      {
        title: 'The words',
        body: 'After this he speaks to his disciples. Rabbi is the title they give him. The Jews were seeking to stone him.',
        lines: [
          { form: 'deinde post hæc dixit discipulis suis', sound: 'deh-EEN-deh post hek DEEK-seet dee-SHEE-poo-lees SOO-ees', gloss: 'then after this he said to his disciples', note: 'æ is eh. sc before i is sh.' },
          { form: 'Rabbi, nunc quærebant te Judæi lapidare', sound: 'RAHB-bee, noonk kweh-REH-bahnt teh yoo-DEH-ee lah-pee-DAH-reh', gloss: 'Rabbi, the Jews were just now seeking to stone you', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Let us go',
        body: 'Eamus invites the disciples with him. in Judæam is into Judea, the object form.',
        lines: [
          { form: 'Eamus in Judæam iterum', sound: 'eh-AH-moos een yoo-DEH-ahm EE-teh-room', gloss: 'Let us go into Judea again', note: 'æ is eh.' },
          { form: 'et iterum vadis illuc?', sound: 'et EE-teh-room VAH-dees EEL-look?', gloss: 'and are you going there again?' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the invitation.',
        lines: [
          { form: 'Eamus in Judæam iterum', sound: 'eh-AH-moos een yoo-DEH-ahm EE-teh-room', gloss: 'Let us go into Judea again' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Eamus in Judæam iterum mean?', answer: 'Let us go into Judea again. Eamus is the hortatory subjunctive.' },
      { prompt: 'What does duobus diebus mean?', answer: 'For two days.' },
      { prompt: 'How do you say Judæam and discipulis?', answer: 'yoo-DEH-ahm. æ is eh. dee-SHEE-poo-lees. sc before i is sh.' },
    ],
  }
}

function twelveHours(): CourseLesson {
  return {
    slug: 'twelve-hours',
    title: 'Twelve hours',
    aim: 'Hear in die and in nocte as in the day and in the night.',
    practices: ['duodecim sunt horæ diei, there are twelve hours of the day', 'lux non est in eo, the light is not in him'],
    passage: { reference: 'John 11:9–10', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'In the day',
        body: 'in with the from-form die is in the day, the time when. in nocte is in the night. If anyone walks in the day, he does not stumble, because he sees the light of this world. If he walks in the night, he stumbles, because the light is not in him.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Are there not twelve hours in the day?',
        lines: [
          { form: 'Nonne duodecim sunt horæ diei?', sound: 'NON-neh doo-OH-deh-cheem soont HOH-reh DEE-eh-ee?', gloss: 'Are there not twelve hours of the day?', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'offendit is he stumbles. lucem is the light, the object form. hujus mundi is of this world.',
        lines: [
          { form: 'non offendit, quia lucem hujus mundi videt', sound: 'non of-FEN-deet, KWEE-ah LOO-chem HOO-yoos MOON-dee VEE-det', gloss: 'he does not stumble, because he sees the light of this world' },
          { form: 'quia lux non est in eo', sound: 'KWEE-ah looks non est een EH-oh', gloss: 'because the light is not in him' },
        ],
      },
      {
        title: 'In the day',
        body: 'in die is the time of walking without a fall. in nocte is the time of the fall.',
        lines: [
          { form: 'Si quis ambulaverit in die, non offendit', sound: 'see kwees ahm-boo-LAH-veh-reet een DEE-eh, non of-FEN-deet', gloss: 'If anyone walks in the day, he does not stumble' },
          { form: 'si autem ambulaverit in nocte, offendit', sound: 'see OW-tem ahm-boo-LAH-veh-reet een NOHK-teh, of-FEN-deet', gloss: 'but if he walks in the night, he stumbles' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the night line.',
        lines: [
          { form: 'si autem ambulaverit in nocte, offendit, quia lux non est in eo', sound: 'see OW-tem ahm-boo-LAH-veh-reet een NOHK-teh, of-FEN-deet, KWEE-ah looks non est een EH-oh', gloss: 'but if he walks in the night, he stumbles, because the light is not in him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does in die mean here?', answer: 'In the day. in with the from-form names the time.' },
      { prompt: 'What does lux non est in eo mean?', answer: 'The light is not in him.' },
      { prompt: 'How do you say horæ and duodecim?', answer: 'HOH-reh. æ is eh. doo-OH-deh-cheem. c before i is ch.' },
    ],
  }
}

function heSleeps(): CourseLesson {
  return {
    slug: 'he-sleeps',
    title: 'He sleeps',
    aim: 'Hear de morte ejus as about his death.',
    practices: ['de morte ejus, about his death', 'de dormitione somni, about the rest of sleep'],
    passage: { reference: 'John 11:11–14', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'About his death',
        body: 'de takes the from-form. de morte is about the death. de dormitione is about the sleep. Jesus had spoken about the death. They thought he was speaking about the rest of sleep. diceret is subjunctive because the clause tells what they thought he was saying.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Lazarus our friend sleeps, but I go that I may wake him from sleep.',
        lines: [
          { form: 'Lazarus amicus noster dormit', sound: 'LAH-dzah-roos AH-mee-koos NOHS-ter DOR-meet', gloss: 'Lazarus our friend sleeps' },
          { form: 'sed vado ut a somno excitem eum', sound: 'sed VAH-doh oot ah SOM-noh EKS-chee-tem EH-oom', gloss: 'but I go that I may wake him from sleep' },
        ],
      },
      {
        title: 'The words',
        body: 'The disciples say that if he sleeps, he will be saved, he will get well.',
        lines: [
          { form: 'Domine, si dormit, salvus erit', sound: 'DOH-mee-neh, see DOR-meet, SAHL-voos EH-reet', gloss: 'Lord, if he sleeps, he will be well', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'About his death',
        body: 'de morte and de dormitione are both about-phrases. The from-form after de names the subject of the speech.',
        lines: [
          { form: 'Dixerat autem Jesus de morte ejus', sound: 'deek-SEH-raht OW-tem YEH-soos deh MOR-teh EH-yoos', gloss: 'But Jesus had spoken about his death' },
          { form: 'illi autem putaverunt quia de dormitione somni diceret', sound: 'EEL-lee OW-tem poo-tah-VEH-roont KWEE-ah deh dor-mee-tsee-OH-neh SOM-nee DEE-cheh-ret', gloss: 'but they thought that he was speaking about the rest of sleep' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Then he tells them plainly. Lazarus is dead.',
        lines: [
          { form: 'Tunc ergo Jesus dixit eis manifeste: Lazarus mortuus est', sound: 'toonk ER-goh YEH-soos DEEK-seet EH-ees mah-nee-FEHS-teh: LAH-dzah-roos MOR-too-oos est', gloss: 'So then Jesus told them plainly: Lazarus is dead' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does de morte ejus mean?', answer: 'About his death. de takes the from-form.' },
      { prompt: 'What did the disciples think he meant?', answer: 'The rest of sleep. de dormitione somni.' },
      { prompt: 'How do you say excitem and dormitione?', answer: 'EK-shee-tem. sc before i is sh. dor-mee-tsee-OH-neh. ti before a vowel is ts.' },
    ],
  }
}

function forYourSake(): CourseLesson {
  return {
    slug: 'for-your-sake',
    title: 'For your sake',
    aim: 'Hear propter vos as for your sake.',
    practices: ['propter vos, for your sake', 'ut moriamur cum eo, that we may die with him'],
    passage: { reference: 'John 11:15–16', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'For your sake',
        body: 'propter takes the object form. vos is you, so propter vos is for your sake. He rejoices for them, that they may believe. Thomas says, Let us also go, that we may die with him.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'He rejoices for their sake, that they may believe, because he was not there.',
        lines: [
          { form: 'et gaudeo propter vos, ut credatis', sound: 'et GOW-deh-oh PROP-ter vohs, oot kreh-DAH-tees', gloss: 'and I rejoice for your sake, that you may believe' },
          { form: 'quoniam non eram ibi, sed eamus ad eum', sound: 'KWOH-nee-ahm non EH-rahm EE-bee, sed eh-AH-moos ahd EH-oom', gloss: 'because I was not there, but let us go to him' },
        ],
      },
      {
        title: 'The words',
        body: 'Thomas is the one called Didymus. He speaks to his fellow disciples.',
        lines: [
          { form: 'Dixit ergo Thomas, qui dicitur Didymus, ad condiscipulos', sound: 'DEEK-seet ER-goh TOH-mahs, kwee DEE-chee-toor DEE-dee-moos, ahd kon-dee-SHEE-poo-lohs', gloss: 'So Thomas, who is called Didymus, said to his fellow disciples' },
        ],
      },
      {
        title: 'For your sake',
        body: 'propter vos gives the persons for whom he rejoices. The purpose of Thomas is dying with him.',
        lines: [
          { form: 'Eamus et nos, ut moriamur cum eo', sound: 'eh-AH-moos et nohs, oot moh-REE-ah-moor koom EH-oh', gloss: 'Let us also go, that we may die with him' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say both purposes.',
        lines: [
          { form: 'gaudeo propter vos, ut credatis', sound: 'GOW-deh-oh PROP-ter vohs, oot kreh-DAH-tees', gloss: 'I rejoice for your sake, that you may believe' },
          { form: 'Eamus et nos, ut moriamur cum eo', sound: 'eh-AH-moos et nohs, oot moh-REE-ah-moor koom EH-oh', gloss: 'Let us also go, that we may die with him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does propter vos mean?', answer: 'For your sake. propter takes the object form.' },
      { prompt: 'What does ut moriamur cum eo mean?', answer: 'That we may die with him.' },
      { prompt: 'How do you say Didymus and condiscipulos?', answer: 'DEE-dee-moos. kon-dee-SHEE-poo-lohs. sc before i is sh.' },
    ],
  }
}

function fifteenStadia(): CourseLesson {
  return {
    slug: 'fifteen-stadia',
    title: 'Fifteen stadia',
    aim: 'Hear quasi stadiis quindecim as about fifteen stadia.',
    practices: ['quasi stadiis quindecim, about fifteen stadia', 'ut consolarentur eas, that they might console them'],
    passage: { reference: 'John 11:17–19', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'About fifteen stadia',
        body: 'stadiis is the from-form, and it measures the distance. quasi stadiis quindecim is about fifteen stadia. Bennett notes the ablative of measure. Many of the Jews had come to Martha and Mary, that they might console them about their brother.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Jesus came, and found him already four days in the tomb.',
        lines: [
          { form: 'Venit itaque Jesus: et invenit eum quatuor dies jam in monumento habentem', sound: 'VEH-neet EE-tah-kweh YEH-soos: et EEN-veh-neet EH-oom KWAH-too-or DEE-ehs yahm een moh-noo-MEN-toh hah-BEN-tem', gloss: 'So Jesus came, and found him already four days in the tomb' },
        ],
      },
      {
        title: 'The words',
        body: 'Bethany was near Jerusalem. juxta takes the object form Jerosolymam.',
        lines: [
          { form: 'Erat autem Bethania juxta Jerosolymam', sound: 'EH-raht OW-tem beh-TAH-nee-ah YOOKS-tah yeh-roh-SOH-lee-mahm', gloss: 'Now Bethany was near Jerusalem' },
          { form: 'quasi stadiis quindecim', sound: 'KWAH-see STAH-dee-ees KWEEN-deh-cheem', gloss: 'about fifteen stadia' },
        ],
      },
      {
        title: 'About fifteen stadia',
        body: 'The from-form stadiis names the measure. Many had come to console the sisters.',
        lines: [
          { form: 'Multi autem ex Judæis venerant ad Martham et Mariam', sound: 'MOOL-tee OW-tem eks yoo-DEH-ees veh-NEH-rahnt ahd MAHR-tahm et MAH-ree-ahm', gloss: 'Many of the Jews had come to Martha and Mary', note: 'æ is eh.' },
          { form: 'ut consolarentur eas de fratre suo', sound: 'oot kon-soh-lah-REN-toor EH-ahs deh FRAH-treh SOO-oh', gloss: 'that they might console them about their brother' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the distance.',
        lines: [
          { form: 'juxta Jerosolymam quasi stadiis quindecim', sound: 'YOOKS-tah yeh-roh-SOH-lee-mahm KWAH-see STAH-dee-ees KWEEN-deh-cheem', gloss: 'near Jerusalem, about fifteen stadia' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quasi stadiis quindecim mean?', answer: 'About fifteen stadia. stadiis is the from-form of measure.' },
      { prompt: 'What does ut consolarentur eas de fratre suo mean?', answer: 'That they might console them about their brother.' },
      { prompt: 'How do you say Judæis and Jerosolymam?', answer: 'yoo-DEH-ees. æ is eh. yeh-roh-SOH-lee-mahm.' },
    ],
  }
}

function ifYouHadBeenHere(): CourseLesson {
  return {
    slug: 'if-you-had-been-here',
    title: 'If you had been here',
    aim: 'Hear si fuisses hic as if you had been here.',
    practices: ['si fuisses hic, if you had been here', 'non fuisset mortuus, he would not have died'],
    passage: { reference: 'John 11:20–22', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'If you had been',
        body: 'fuisses and fuisset are pluperfect subjunctive. The condition is contrary to fact: if you had been here, my brother would not have died. He was not there, and the brother did die. Allen and Greenough put both verbs of a past contrary-to-fact condition in the pluperfect subjunctive.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When Martha heard that Jesus was coming, she went to meet him. Mary was sitting at home.',
        lines: [
          { form: 'Martha ergo ut audivit quia Jesus venit, occurrit illi', sound: 'MAHR-tah ER-goh oot ow-DEE-veet KWEE-ah YEH-soos VEH-neet, ok-KOOR-reet EEL-lee', gloss: 'So Martha, when she heard that Jesus was coming, went to meet him' },
          { form: 'Maria autem domi sedebat', sound: 'MAH-ree-ah OW-tem DOH-mee seh-DEH-baht', gloss: 'But Mary was sitting at home' },
        ],
      },
      {
        title: 'The words',
        body: 'She still knows that whatever he asks of God, God will give him.',
        lines: [
          { form: 'sed et nunc scio quia quæcumque poposceris a Deo', sound: 'sed et noonk SHEE-oh KWEE-ah kweh-KOOM-kweh poh-POH-sheh-rees ah DEH-oh', gloss: 'but even now I know that whatever you ask of God', note: 'æ is eh.', href: '/lexicon/L0020' },
          { form: 'dabit tibi Deus', sound: 'DAH-beet TEE-bee DEH-oos', gloss: 'God will give you', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'If you had been',
        body: 'Both verbs are pluperfect subjunctive. The being-here did not happen. The death did.',
        lines: [
          { form: 'Domine, si fuisses hic, frater meus non fuisset mortuus', sound: 'DOH-mee-neh, see foo-EES-sehs heek, FRAH-ter MEH-oos non foo-EES-set MOR-too-oos', gloss: 'Lord, if you had been here, my brother would not have died', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say Martha line.',
        lines: [
          { form: 'si fuisses hic, frater meus non fuisset mortuus', sound: 'see foo-EES-sehs heek, FRAH-ter MEH-oos non foo-EES-set MOR-too-oos', gloss: 'if you had been here, my brother would not have died' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does si fuisses hic, non fuisset mortuus mean?', answer: 'If you had been here, he would not have died. Both verbs are pluperfect subjunctive.' },
      { prompt: 'What does quæcumque poposceris a Deo, dabit tibi Deus mean?', answer: 'Whatever you ask of God, God will give you.' },
      { prompt: 'How do you say fuisses and quæcumque?', answer: 'foo-EES-sehs. kweh-KOOM-kweh. æ is eh.' },
    ],
  }
}

function iAmTheResurrection(): CourseLesson {
  return {
    slug: 'i-am-the-resurrection',
    title: 'I am the resurrection',
    aim: 'Hear etiam si mortuus fuerit, vivet as even if he dies, he will live.',
    practices: ['Ego sum resurrectio et vita, I am the resurrection and the life', 'non morietur in æternum, he will not die forever'],
    passage: { reference: 'John 11:23–27', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'Even if he dies',
        body: 'fuerit is future perfect, he has died, seen from the time of living. vivet is the future, he will live. etiam si sets that death as the case that still does not stop the life. non morietur is also future: he will not die forever.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Your brother will rise. Martha knows he will rise in the resurrection on the last day.',
        lines: [
          { form: 'Resurget frater tuus', sound: 'reh-SOOR-jet FRAH-ter TOO-oos', gloss: 'Your brother will rise' },
          { form: 'Scio quia resurget in resurrectione in novissimo die', sound: 'SHEE-oh KWEE-ah reh-SOOR-jet een reh-soor-rek-tsee-OH-neh een noh-VEES-see-moh DEE-eh', gloss: 'I know that he will rise in the resurrection on the last day' },
        ],
      },
      {
        title: 'The words',
        body: 'He asks whether she believes this. She has believed that he is the Christ, the Son of the living God.',
        lines: [
          { form: 'Credis hoc?', sound: 'KREH-dees hok?', gloss: 'Do you believe this?' },
          { form: 'ego credidi quia tu es Christus, Filius Dei vivi', sound: 'EH-goh KREH-dee-dee KWEE-ah too ehs KREE-stoos, FEE-lee-oos DEH-ee VEE-vee', gloss: 'I have believed that you are the Christ, the Son of the living God', href: '/lexicon/L0021' },
        ],
      },
      {
        title: 'Even if he dies',
        body: 'The future perfect fuerit puts the dying first. vivet is what follows. The one who lives and believes will not die forever.',
        lines: [
          { form: 'Ego sum resurrectio et vita', sound: 'EH-goh soom reh-soor-REK-tsee-oh et VEE-tah', gloss: 'I am the resurrection and the life' },
          { form: 'qui credit in me, etiam si mortuus fuerit, vivet', sound: 'kwee KREH-deet een meh, EH-tsee-ahm see MOR-too-oos FOO-eh-reet, VEE-vet', gloss: 'he who believes in me, even if he dies, will live' },
          { form: 'et omnis qui vivit et credit in me, non morietur in æternum', sound: 'et OM-nees kwee VEE-veet et KREH-deet een meh, non moh-ree-EH-toor een eh-TER-noom', gloss: 'and everyone who lives and believes in me will not die forever', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say who he is, in her words.',
        lines: [
          { form: 'tu es Christus, Filius Dei vivi, qui in hunc mundum venisti', sound: 'too ehs KREE-stoos, FEE-lee-oos DEH-ee VEE-vee, kwee een hoonk MOON-doom veh-NEES-tee', gloss: 'you are the Christ, the Son of the living God, who have come into this world', href: '/lexicon/L0032' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does etiam si mortuus fuerit, vivet mean?', answer: 'Even if he dies, he will live. fuerit is future perfect. vivet is future.' },
      { prompt: 'What does Ego sum resurrectio et vita mean?', answer: 'I am the resurrection and the life.' },
      { prompt: 'How do you say morietur and æternum?', answer: 'moh-ree-EH-toor. The e of -etur is long. eh-TER-noom. æ is eh.' },
    ],
  }
}

function theTeacherIsHere(): CourseLesson {
  return {
    slug: 'the-teacher-is-here',
    title: 'The teacher is here',
    aim: 'Hear cum vidissent as when they had seen.',
    practices: ['Magister adest, et vocat te, The teacher is here, and calls you', 'nondum enim venerat, for he had not yet come'],
    passage: { reference: 'John 11:28–31', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'When they had seen',
        body: 'cum with the pluperfect subjunctive vidissent means when they had seen. The seeing is complete before they follow her. Allen and Greenough use this cum for time in past narrative. nondum enim gives the reason Mary was called out: Jesus had not yet come into the village.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'She went and called her sister Mary quietly. The teacher is here, and he calls you.',
        lines: [
          { form: 'vocavit Mariam sororem suam silentio', sound: 'voh-KAH-veet MAH-ree-ahm SOH-roh-rem SOO-ahm see-LEN-tsee-oh', gloss: 'she called Mary her sister quietly' },
          { form: 'Magister adest, et vocat te', sound: 'mah-JEES-ter AH-dest, et VOH-kaht teh', gloss: 'The teacher is here, and calls you' },
        ],
      },
      {
        title: 'The words',
        body: 'She rises quickly and comes to him. He had not yet come into the village. He was still in that place where Martha had met him.',
        lines: [
          { form: 'Illa ut audivit, surgit cito, et venit ad eum', sound: 'EEL-lah oot ow-DEE-veet, SOOR-jeet CHEE-toh, et VEH-neet ahd EH-oom', gloss: 'When she heard, she rises quickly and comes to him' },
          { form: 'nondum enim venerat Jesus in castellum', sound: 'NON-doom EH-neem veh-NEH-raht YEH-soos een kahs-TEL-loom', gloss: 'for Jesus had not yet come into the village' },
        ],
      },
      {
        title: 'When they had seen',
        body: 'The Jews who were with her in the house follow her. cum vidissent marks the time. They say she is going to the tomb to weep there.',
        lines: [
          { form: 'cum vidissent Mariam quia cito surrexit, et exiit, secuti sunt eam', sound: 'koom vee-DEES-sent MAH-ree-ahm KWEE-ah CHEE-toh soor-REK-seet, et EK-see-eet, seh-KOO-tee soont EH-ahm', gloss: 'when they had seen that Mary rose quickly and went out, they followed her' },
          { form: 'Quia vadit ad monumentum, ut ploret ibi', sound: 'KWEE-ah VAH-deet ahd moh-noo-MEN-toom, oot PLOH-ret EE-bee', gloss: 'She is going to the tomb, to weep there' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the quiet message.',
        lines: [
          { form: 'Magister adest, et vocat te', sound: 'mah-JEES-ter AH-dest, et VOH-kaht teh', gloss: 'The teacher is here, and calls you' },
          { form: 'nondum enim venerat Jesus in castellum', sound: 'NON-doom EH-neem veh-NEH-raht YEH-soos een kahs-TEL-loom', gloss: 'for Jesus had not yet come into the village' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does cum vidissent mean?', answer: 'When they had seen. cum with the pluperfect subjunctive gives the time.' },
      { prompt: 'What does Magister adest, et vocat te mean?', answer: 'The teacher is here, and calls you.' },
      { prompt: 'How do you say silentio and vidissent?', answer: 'see-LEN-tsee-oh. ti before a vowel is ts. vee-DEES-sent.' },
    ],
  }
}

function jesusWept(): CourseLesson {
  return {
    slug: 'jesus-wept',
    title: 'Jesus wept',
    aim: 'Hear lacrimatus est as he wept.',
    practices: ['lacrimatus est Jesus, Jesus wept', 'si fuisses hic, non esset mortuus, if you had been here, he would not be dead'],
    passage: { reference: 'John 11:32–35', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'He wept',
        body: 'lacrimatus est is a deponent perfect. The form is passive, and the sense is active: he wept. Lewis and Short list lacrimor as deponent. esset is imperfect subjunctive: he would not be dead. fuisses is pluperfect: if you had been here.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Mary fell at his feet. Lord, if you had been here, my brother would not be dead.',
        lines: [
          { form: 'cecidit ad pedes ejus', sound: 'CHEH-chee-deet ahd PEH-dehs EH-yoos', gloss: 'she fell at his feet' },
          { form: 'Domine, si fuisses hic, non esset mortuus frater meus', sound: 'DOH-mee-neh, see foo-EES-sehs heek, non EHS-set MOR-too-oos FRAH-ter MEH-oos', gloss: 'Lord, if you had been here, my brother would not be dead', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'The words',
        body: 'He saw her weeping, and the Jews who had come with her weeping. He groaned in spirit and troubled himself.',
        lines: [
          { form: 'ut vidit eam plorantem', sound: 'oot VEE-deet EH-ahm ploh-RAHN-tem', gloss: 'when he saw her weeping' },
          { form: 'infremuit spiritu, et turbavit seipsum', sound: 'een-freh-MOO-eet SPEE-ree-too, et toor-BAH-veet seh-EEP-soom', gloss: 'he groaned in spirit, and troubled himself', href: '/lexicon/L0015' },
        ],
      },
      {
        title: 'He wept',
        body: 'lacrimatus est needs no object. The weeping is his own act. They ask where they have laid him.',
        lines: [
          { form: 'Ubi posuistis eum?', sound: 'OO-bee poh-soo-EES-tees EH-oom?', gloss: 'Where have you laid him?' },
          { form: 'Et lacrimatus est Jesus', sound: 'et lah-kree-MAH-toos est YEH-soos', gloss: 'And Jesus wept' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the short verse.',
        lines: [
          { form: 'Et lacrimatus est Jesus', sound: 'et lah-kree-MAH-toos est YEH-soos', gloss: 'And Jesus wept' },
          { form: 'Domine, veni, et vide', sound: 'DOH-mee-neh, VEH-nee, et VEE-deh', gloss: 'Lord, come and see', href: '/lexicon/L0019' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does lacrimatus est mean?', answer: 'He wept. The form is passive, and the sense is active, because the verb is deponent.' },
      { prompt: 'What does non esset mortuus mean?', answer: 'He would not be dead. esset is imperfect subjunctive.' },
      { prompt: 'How do you say lacrimatus and spiritu?', answer: 'lah-kree-MAH-toos. SPEE-ree-too.' },
    ],
  }
}

function couldNotThisMan(): CourseLesson {
  return {
    slug: 'could-not-this-man',
    title: 'Could not this man',
    aim: 'Hear facere ut non moreretur as to cause that he should not die.',
    practices: ['Ecce quomodo amabat eum, See how he loved him', 'ut hic non moreretur, that this man should not die'],
    passage: { reference: 'John 11:36–37', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'That he should not die',
        body: 'facere ut with the subjunctive is to bring about a result. Could not this man, who opened the eyes of the man born blind, cause that this man should not die? Allen and Greenough treat ut after facio as a result clause.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The Jews said, See how he loved him.',
        lines: [
          { form: 'Dixerunt ergo Judæi: Ecce quomodo amabat eum', sound: 'deek-SEH-roont ER-goh yoo-DEH-ee: EHT-cheh KWOH-moh-doh ah-MAH-baht EH-oom', gloss: 'So the Jews said: See how he loved him', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'Some of them speak of the man born blind. cæci nati is of one born blind.',
        lines: [
          { form: 'Quidam autem ex ipsis dixerunt', sound: 'KWEE-dahm OW-tem eks EEP-sees deek-SEH-roont', gloss: 'But some of them said' },
          { form: 'qui aperuit oculos cæci nati', sound: 'kwee ah-peh-ROO-eet OH-koo-lohs CHEH-chee NAH-tee', gloss: 'who opened the eyes of the man born blind', note: 'c before æ is ch, and æ is eh.' },
        ],
      },
      {
        title: 'That he should not die',
        body: 'ut non moreretur is the result they think he might have caused. moreretur is subjunctive.',
        lines: [
          { form: 'facere ut hic non moreretur', sound: 'FAH-cheh-reh oot heek non moh-reh-REH-toor', gloss: 'to cause that this man should not die' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the whole question.',
        lines: [
          { form: 'Non poterat hic, qui aperuit oculos cæci nati, facere ut hic non moreretur?', sound: 'non poh-TEH-raht heek, kwee ah-peh-ROO-eet OH-koo-lohs CHEH-chee NAH-tee, FAH-cheh-reh oot heek non moh-reh-REH-toor?', gloss: 'Could not this man, who opened the eyes of the man born blind, cause that this man should not die?' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does facere ut hic non moreretur mean?', answer: 'To cause that this man should not die. ut with the subjunctive is the result.' },
      { prompt: 'What does Ecce quomodo amabat eum mean?', answer: 'See how he loved him.' },
      { prompt: 'How do you say cæci and moreretur?', answer: 'CHEH-chee. c before æ is ch. moh-reh-REH-toor.' },
    ],
  }
}

function ifYouBelieve(): CourseLesson {
  return {
    slug: 'if-you-believe',
    title: 'If you believe',
    aim: 'Hear si credideris, videbis as if you believe, you will see.',
    practices: ['si credideris, videbis, if you believe, you will see', 'jam fœtet, he already stinks'],
    passage: { reference: 'John 11:38–40', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'If you believe',
        body: 'credideris is future perfect: if you have believed, if you believe. videbis is the future: you will see. The seeing follows the believing. fœtet is he stinks. The œ is eh.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Again groaning in himself, he comes to the tomb. It was a cave, and a stone was laid upon it.',
        lines: [
          { form: 'Jesus ergo rursum fremens in semetipso, venit ad monumentum', sound: 'YEH-soos ER-goh ROOR-soom FREH-mens een seh-meh-TEEP-soh, VEH-neet ahd moh-noo-MEN-toom', gloss: 'So Jesus, again groaning in himself, comes to the tomb' },
          { form: 'Erat autem spelunca, et lapis superpositus erat ei', sound: 'EH-raht OW-tem speh-LOON-kah, et LAH-pees soo-per-POH-see-toos EH-raht EH-ee', gloss: 'Now it was a cave, and a stone was laid upon it' },
        ],
      },
      {
        title: 'The words',
        body: 'Take away the stone. Martha, the sister of the one who had died, says he already stinks, for it is the fourth day.',
        lines: [
          { form: 'Tollite lapidem', sound: 'TOL-lee-teh LAH-pee-dem', gloss: 'Take away the stone' },
          { form: 'Domine, jam fœtet, quatriduanus est enim', sound: 'DOH-mee-neh, yahm FEH-tet, kwah-tree-DOO-ah-noos est EH-neem', gloss: 'Lord, he already stinks, for it is the fourth day', note: 'œ is eh.', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'If you believe',
        body: 'The future perfect stands in the si clause. The future videbis is the sight of the glory of God.',
        lines: [
          { form: 'Nonne dixi tibi quoniam si credideris, videbis gloriam Dei?', sound: 'NON-neh DEEK-see TEE-bee KWOH-nee-ahm see kreh-DEE-deh-rees, vee-DEH-bees GLOH-ree-ahm DEH-ee?', gloss: 'Did I not tell you that if you believe, you will see the glory of God?', href: '/lexicon/L0034' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the promise.',
        lines: [
          { form: 'si credideris, videbis gloriam Dei', sound: 'see kreh-DEE-deh-rees, vee-DEH-bees GLOH-ree-ahm DEH-ee', gloss: 'if you believe, you will see the glory of God', href: '/lexicon/L0020' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does si credideris, videbis mean?', answer: 'If you believe, you will see. credideris is future perfect. videbis is future.' },
      { prompt: 'What does jam fœtet mean?', answer: 'He already stinks.' },
      { prompt: 'How do you say fœtet and credideris?', answer: 'FEH-tet. œ is eh. kreh-DEE-deh-rees.' },
    ],
  }
}

function lazarusComeForth(): CourseLesson {
  return {
    slug: 'lazarus-come-forth',
    title: 'Lazarus, come forth',
    aim: 'Hear voce magna as with a loud voice.',
    practices: ['voce magna clamavit, he cried with a loud voice', 'Lazare, veni foras, Lazarus, come forth'],
    passage: { reference: 'John 11:41–44', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'With a loud voice',
        body: 'voce magna is the from-form with an adjective, the manner of the cry: with a loud voice. Allen and Greenough allow the ablative of manner without cum when an adjective is present. Lazare is the calling-form, the vocative. gratias ago is I give thanks.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'They took away the stone. With eyes lifted up, he says, Father, I thank you because you have heard me.',
        lines: [
          { form: 'Jesus autem, elevatis sursum oculis, dixit', sound: 'YEH-soos OW-tem, eh-leh-VAH-tees SOOR-soom OH-koo-lees, DEEK-seet', gloss: 'And Jesus, with eyes lifted up, said' },
          { form: 'Pater, gratias ago tibi quoniam audisti me', sound: 'PAH-ter, GRAH-tsee-ahs AH-goh TEE-bee KWOH-nee-ahm ow-DEES-tee meh', gloss: 'Father, I thank you because you have heard me', note: 'ti before a vowel is ts.', href: '/lexicon/L0003' },
        ],
      },
      {
        title: 'The words',
        body: 'He knew that the Father always hears him. He spoke because of the crowd standing around, that they might believe.',
        lines: [
          { form: 'Ego autem sciebam quia semper me audis', sound: 'EH-goh OW-tem shee-EH-bahm KWEE-ah SEM-per meh OW-dees', gloss: 'But I knew that you always hear me', note: 'sc before i is sh.' },
          { form: 'sed propter populum qui circumstat, dixi', sound: 'sed PROP-ter POH-poo-loom kwee cheer-KOOMS-taht, DEEK-see', gloss: 'but because of the crowd that stands around, I said' },
        ],
      },
      {
        title: 'With a loud voice',
        body: 'voce magna names the manner. Lazare calls him. The one who had been dead came out, bound.',
        lines: [
          { form: 'voce magna clamavit: Lazare, veni foras', sound: 'VOH-cheh MAH-nyah klah-MAH-veet: lah-DZAH-reh, VEH-nee FOH-rahs', gloss: 'with a loud voice he cried: Lazarus, come forth' },
          { form: 'Solvite eum et sinite abire', sound: 'sohl-VEE-teh EH-oom et SEE-nee-teh ah-BEE-reh', gloss: 'Unbind him, and let him go' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the cry.',
        lines: [
          { form: 'Lazare, veni foras', sound: 'lah-DZAH-reh, VEH-nee FOH-rahs', gloss: 'Lazarus, come forth' },
          { form: 'ut credant quia tu me misisti', sound: 'oot KREH-dahnt KWEE-ah too meh mee-SEES-tee', gloss: 'that they may believe that you sent me' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does voce magna clamavit mean?', answer: 'He cried with a loud voice. voce magna is the from-form of manner.' },
      { prompt: 'What does Lazare, veni foras mean?', answer: 'Lazarus, come forth. Lazare is the calling-form.' },
      { prompt: 'How do you say gratias and sciebam?', answer: 'GRAH-tsee-ahs. ti before a vowel is ts. shee-EH-bahm. sc before i is sh.' },
    ],
  }
}

function whatShallWeDo(): CourseLesson {
  return {
    slug: 'what-shall-we-do',
    title: 'What shall we do',
    aim: 'Hear Quid faciamus as What shall we do?',
    practices: ['Quid faciamus, What shall we do', 'hic homo multa signa facit, this man does many signs'],
    passage: { reference: 'John 11:45–48', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'What shall we do',
        body: 'faciamus is the we-form in a question that deliberates. Quid faciamus is What are we to do, What shall we do. Allen and Greenough call this the deliberative subjunctive. Many of the Jews believed. The chief priests and the Pharisees gathered a council.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Many of the Jews who had come to Mary and Martha, and had seen what Jesus did, believed in him. Some went to the Pharisees.',
        lines: [
          { form: 'Multi ergo ex Judæis, qui venerant ad Mariam, et Martham, et viderant quæ fecit Jesus, crediderunt in eum', sound: 'MOOL-tee ER-goh eks yoo-DEH-ees, kwee veh-NEH-rahnt ahd MAH-ree-ahm, et MAHR-tahm, et vee-DEH-rahnt kweh FEH-cheet YEH-soos, kreh-dee-DEH-roont een EH-oom', gloss: 'So many of the Jews, who had come to Mary and Martha, and had seen what Jesus did, believed in him', note: 'æ is eh.' },
          { form: 'Quidam autem ex ipsis abierunt ad pharisæos', sound: 'KWEE-dahm OW-tem eks EEP-sees ah-bee-EH-roont ahd fah-ree-SEH-ohs', gloss: 'But some of them went away to the Pharisees', note: 'ph is f. æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'If they let him alone, all will believe, and the Romans will come and take away their place and nation.',
        lines: [
          { form: 'Si dimittimus eum sic, omnes credent in eum', sound: 'see dee-MEET-tee-moos EH-oom seek, OM-nehs KREH-dent een EH-oom', gloss: 'If we let him alone thus, all will believe in him' },
          { form: 'et venient Romani, et tollent nostrum locum, et gentem', sound: 'et veh-NEE-ent ROH-mah-nee, et TOL-lent NOHS-troom LOH-koom, et JEN-tem', gloss: 'and the Romans will come, and take away our place and nation' },
        ],
      },
      {
        title: 'What shall we do',
        body: 'The question does not ask for a fact. It asks what they are to do. The reason is that this man does many signs.',
        lines: [
          { form: 'Quid faciamus, quia hic homo multa signa facit?', sound: 'kweed fah-chee-AH-moos, KWEE-ah heek HOH-moh MOOL-tah SEE-nyah FAH-cheet?', gloss: 'What shall we do, because this man does many signs?', note: 'gn is ny.', href: '/lexicon/L0037' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the question.',
        lines: [
          { form: 'Quid faciamus, quia hic homo multa signa facit?', sound: 'kweed fah-chee-AH-moos, KWEE-ah heek HOH-moh MOOL-tah SEE-nyah FAH-cheet?', gloss: 'What shall we do, because this man does many signs?' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Quid faciamus mean?', answer: 'What shall we do? The subjunctive deliberates.' },
      { prompt: 'What does Si dimittimus eum sic mean?', answer: 'If we let him alone thus.' },
      { prompt: 'How do you say faciamus and signa?', answer: 'fah-chee-AH-moos. c before i is ch. SEE-nyah. gn is ny.' },
    ],
  }
}

function oneManShouldDie(): CourseLesson {
  return {
    slug: 'one-man-should-die',
    title: 'That one man should die',
    aim: 'Hear ut unus moriatur homo as that one man should die.',
    practices: ['expedit vobis ut unus moriatur homo, it is expedient for you that one man should die', 'cum esset pontifex, since he was high priest'],
    passage: { reference: 'John 11:49–52', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'That one man should die',
        body: 'ut with the subjunctive after expedit names what is expedient. ut unus moriatur homo pro populo is that one man should die for the people. cum esset gives the circumstance: since he was high priest that year, he prophesied. He did not say this of himself.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Caiaphas, who was high priest that year, said to them, You know nothing.',
        lines: [
          { form: 'Unus autem ex ipsis, Caiphas nomine, cum esset pontifex anni illius', sound: 'OO-noos OW-tem eks EEP-sees, KAH-ee-fahs NOH-mee-neh, koom EHS-set PON-tee-feks AHN-nee EEL-lee-oos', gloss: 'But one of them, Caiaphas by name, since he was high priest that year' },
          { form: 'Vos nescitis quidquam', sound: 'vohs neh-SHEE-tees KWEED-kwahm', gloss: 'You do not know anything', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'He did not say this of himself. He prophesied that Jesus was going to die for the nation, and to gather the scattered children of God.',
        lines: [
          { form: 'Hoc autem a semetipso non dixit', sound: 'hok OW-tem ah seh-meh-TEEP-soh non DEEK-seet', gloss: 'But this he did not say of himself' },
          { form: 'prophetavit, quod Jesus moriturus erat pro gente', sound: 'proh-feh-TAH-veet, kwod YEH-soos moh-REE-too-roos EH-raht proh JEN-teh', gloss: 'he prophesied that Jesus was going to die for the nation' },
          { form: 'ut filios Dei, qui erant dispersi, congregaret in unum', sound: 'oot FEE-lee-ohs DEH-ee, kwee EH-rahnt dees-PER-see, kon-GREH-gah-ret een OO-noom', gloss: 'that he might gather into one the children of God who were scattered', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'That one man should die',
        body: 'expedit states the advantage. ut moriatur states the death that brings it. pro populo is for the people.',
        lines: [
          { form: 'expedit vobis ut unus moriatur homo pro populo', sound: 'EKS-peh-deet VOH-bees oot OO-noos moh-ree-AH-toor HOH-moh proh POH-poo-loh', gloss: 'it is expedient for you that one man should die for the people', href: '/lexicon/L0037' },
          { form: 'et non tota gens pereat', sound: 'et non TOH-tah jens PEH-reh-aht', gloss: 'and the whole nation not perish' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the counsel.',
        lines: [
          { form: 'ut unus moriatur homo pro populo, et non tota gens pereat', sound: 'oot OO-noos moh-ree-AH-toor HOH-moh proh POH-poo-loh, et non TOH-tah jens PEH-reh-aht', gloss: 'that one man should die for the people, and the whole nation not perish' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does expedit vobis ut unus moriatur homo mean?', answer: 'It is expedient for you that one man should die. ut with the subjunctive names what is expedient.' },
      { prompt: 'What does cum esset pontifex anni illius mean?', answer: 'Since he was high priest that year.' },
      { prompt: 'How do you say nescitis and moriatur?', answer: 'neh-SHEE-tees. sc before i is sh. The i is long. moh-ree-AH-toor.' },
    ],
  }
}

function fromThatDay(): CourseLesson {
  return {
    slug: 'from-that-day',
    title: 'From that day',
    aim: 'Hear ubi sit as where he is.',
    practices: ['ut interficerent eum, that they might kill him', 'ubi sit, where he is'],
    passage: { reference: 'John 11:53–56', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'Where he is',
        body: 'ubi sit is an indirect question, so sit is subjunctive. Where he is, not a fact they already hold, but the thing someone must point out. From that day they planned that they might kill him. The Passover of the Jews was near.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'From that day they planned to kill him. Jesus no longer walked openly among the Jews.',
        lines: [
          { form: 'Ab illo ergo die cogitaverunt ut interficerent eum', sound: 'ahb EEL-loh ER-goh DEE-eh koh-jee-tah-VEH-roont oot een-ter-fee-CHEH-rent EH-oom', gloss: 'So from that day they planned that they might kill him' },
          { form: 'Jesus ergo jam non in palam ambulabat apud Judæos', sound: 'YEH-soos ER-goh yahm non een PAH-lahm ahm-boo-LAH-baht AH-pood yoo-DEH-ohs', gloss: 'So Jesus no longer walked openly among the Jews', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'He went to a region near the desert, to a city called Ephraim, and stayed there with his disciples. The Passover was near.',
        lines: [
          { form: 'in civitatem quæ dicitur Ephrem', sound: 'een chee-VEE-tah-tem kweh DEE-chee-toor EF-rem', gloss: 'to a city called Ephraim', note: 'æ is eh.' },
          { form: 'Proximum autem erat Pascha Judæorum', sound: 'PROK-see-moom OW-tem EH-raht PAHS-kah yoo-deh-OH-room', gloss: 'Now the Passover of the Jews was near', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Where he is',
        body: 'The command is that if anyone knows where he is, he should report it, so that they may seize him. sit is subjunctive in the indirect question.',
        lines: [
          { form: 'ut si quis cognoverit ubi sit, indicet', sound: 'oot see kwees koh-NYOH-veh-reet OO-bee seet, EEN-dee-chet', gloss: 'that if anyone knows where he is, he should report it', note: 'gn is ny.' },
          { form: 'ut apprehendant eum', sound: 'oot ahp-preh-HEN-dahnt EH-oom', gloss: 'so that they may seize him' },
        ],
      },
      {
        title: 'Say it again',
        body: 'They were asking one another in the temple.',
        lines: [
          { form: 'Quid putatis, quia non venit ad diem festum?', sound: 'kweed poo-TAH-tees, KWEE-ah non VEH-neet ahd DEE-em FEHS-toom?', gloss: 'What do you think, that he will not come to the feast?' },
          { form: 'ubi sit', sound: 'OO-bee seet', gloss: 'where he is' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ubi sit mean?', answer: 'Where he is. The indirect question takes the subjunctive.' },
      { prompt: 'What does cogitaverunt ut interficerent eum mean?', answer: 'They planned that they might kill him.' },
      { prompt: 'How do you say cognoverit and Judæos?', answer: 'koh-NYOH-veh-reet. gn is ny. yoo-DEH-ohs. æ is eh.' },
    ],
  }
}

function theFeetOfJesus(): CourseLesson {
  return {
    slug: 'the-feet-of-jesus',
    title: 'The feet of Jesus',
    aim: 'Hear pedes Jesu as the feet of Jesus.',
    practices: ['pedes Jesu, the feet of Jesus', 'libram unguenti, a pound of ointment'],
    passage: { reference: 'John 12:1–3', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'Of Jesus',
        body: 'Jesu is the of-form of Jesus. pedes Jesu is the feet of Jesus. She anointed them and wiped them with her hair. The house was filled with the odor of the ointment. Six days before the Passover he came to Bethany, where Lazarus had been dead, whom Jesus raised.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Six days before the Passover Jesus came to Bethany, where Lazarus had been dead, whom Jesus raised.',
        lines: [
          { form: 'Jesus ergo ante sex dies Paschæ venit Bethaniam', sound: 'YEH-soos ER-goh AHN-teh seks DEE-ehs PAHS-keh VEH-neet beh-TAH-nee-ahm', gloss: 'So six days before the Passover Jesus came to Bethany', note: 'æ is eh.' },
          { form: 'ubi Lazarus fuerat mortuus, quem suscitavit Jesus', sound: 'OO-bee LAH-dzah-roos foo-EH-raht MOR-too-oos, kwem soo-shee-TAH-veet YEH-soos', gloss: 'where Lazarus had been dead, whom Jesus raised' },
        ],
      },
      {
        title: 'The words',
        body: 'They made him a supper there, and Martha served. Lazarus was one of those at table with him.',
        lines: [
          { form: 'Fecerunt autem ei cœnam ibi, et Martha ministrabat', sound: 'feh-CHEH-roont OW-tem EH-ee CHEH-nahm EE-bee, et MAHR-tah mee-nees-TRAH-baht', gloss: 'And they made him a supper there, and Martha served', note: 'œ is eh. c before œ is ch.' },
          { form: 'Lazarus vero unus erat ex discumbentibus cum eo', sound: 'LAH-dzah-roos VEH-roh OO-noos EH-raht eks dees-koom-BEN-tee-boos koom EH-oh', gloss: 'and Lazarus was one of those reclining with him', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'Of Jesus',
        body: 'Jesu names whose feet. She took a pound of costly ointment of pure nard.',
        lines: [
          { form: 'accepit libram unguenti nardi pistici pretiosi', sound: 'aht-CHEH-peet LEE-brahm oon-GWEN-tee NAHR-dee PEES-tee-chee preh-TEE-oh-see', gloss: 'she took a pound of costly ointment of pure nard', note: 'cc before e is t-ch.' },
          { form: 'et unxit pedes Jesu, et extersit pedes ejus capillis suis', sound: 'et OONK-seet PEH-dehs YEH-soo, et eks-TER-seet PEH-dehs EH-yoos kah-PEEL-lees SOO-ees', gloss: 'and anointed the feet of Jesus, and wiped his feet with her hair' },
        ],
      },
      {
        title: 'Say it again',
        body: 'The house was filled from the odor of the ointment.',
        lines: [
          { form: 'et domus impleta est ex odore unguenti', sound: 'et DOH-moos EEM-pleh-tah est eks OH-doh-reh oon-GWEN-tee', gloss: 'and the house was filled with the odor of the ointment' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does pedes Jesu mean?', answer: 'The feet of Jesus. Jesu is the of-form.' },
      { prompt: 'What does ante sex dies Paschæ mean?', answer: 'Six days before the Passover.' },
      { prompt: 'How do you say Paschæ and cœnam?', answer: 'PAHS-keh. æ is eh. CHEH-nahm. c before œ is ch, and œ is eh.' },
    ],
  }
}

function threeHundredDenarii(): CourseLesson {
  return {
    slug: 'three-hundred-denarii',
    title: 'Three hundred denarii',
    aim: 'Hear trecentis denariis as for three hundred denarii.',
    practices: ['trecentis denariis, for three hundred denarii', 'datum est egenis, it was given to the poor'],
    passage: { reference: 'John 12:4–6', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'For three hundred denarii',
        body: 'trecentis denariis is the from-form of price. The ointment was not sold for three hundred denarii. Allen and Greenough put the price in the ablative. Judas said this because he was a thief, and he used to carry what was put in.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Judas Iscariot, one of his disciples, who was about to betray him, speaks.',
        lines: [
          { form: 'Dixit ergo unus ex discipulis ejus, Judas Iscariotes, qui erat eum traditurus', sound: 'DEEK-seet ER-goh OO-noos eks dee-SHEE-poo-lees EH-yoos, YOO-dahs ees-kah-REE-oh-tehs, kwee EH-raht EH-oom trah-DEE-too-roos', gloss: 'So one of his disciples, Judas Iscariot, who was about to betray him, said', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'He asks why the ointment was not sold and given to the poor. He said this because the poor did not matter to him.',
        lines: [
          { form: 'non quia de egenis pertinebat ad eum', sound: 'non KWEE-ah deh EH-jeh-nees per-tee-NEH-baht ahd EH-oom', gloss: 'not because he cared about the poor' },
          { form: 'sed quia fur erat', sound: 'sed KWEE-ah foor EH-raht', gloss: 'but because he was a thief' },
        ],
      },
      {
        title: 'For three hundred denarii',
        body: 'The from-form names the price. veniit is it was sold, as the Clementine spells it.',
        lines: [
          { form: 'Quare hoc unguentum non veniit trecentis denariis, et datum est egenis?', sound: 'KWAH-reh hok oon-GWEN-toom non veh-NEE-eet treh-CHEN-tees deh-NAH-ree-ees, et DAH-toom est EH-jeh-nees?', gloss: 'Why was this ointment not sold for three hundred denarii, and given to the poor?' },
        ],
      },
      {
        title: 'Say it again',
        body: 'He carried what was put in the bag.',
        lines: [
          { form: 'et loculos habens, ea quæ mittebantur, portabat', sound: 'et LOH-koo-lohs HAH-bens, EH-ah kweh meet-teh-BAHN-toor, por-TAH-baht', gloss: 'and having the bag, he used to carry what was put in', note: 'æ is eh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does trecentis denariis mean?', answer: 'For three hundred denarii. The from-form names the price.' },
      { prompt: 'Why did Judas say it?', answer: 'Because he was a thief. sed quia fur erat.' },
      { prompt: 'How do you say discipulis and quæ?', answer: 'dee-SHEE-poo-lees. sc before i is sh. kweh. æ is eh.' },
    ],
  }
}

function letHerKeepIt(): CourseLesson {
  return {
    slug: 'let-her-keep-it',
    title: 'Let her keep it',
    aim: 'Hear Sinite illam ut servet as Let her keep it.',
    practices: ['Sinite illam ut servet illud, Let her keep it', 'me autem non semper habetis, but me you do not always have'],
    passage: { reference: 'John 12:7–8', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'Let her keep it',
        body: 'Sinite is the command, let her. ut servet is the subjunctive of what they are to allow: that she may keep it for the day of his burial. The poor they always have with them. Him they do not always have.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Jesus says, Let her keep it for the day of my burial.',
        lines: [
          { form: 'Dixit ergo Jesus: Sinite illam ut in diem sepulturæ meæ servet illud', sound: 'DEEK-seet ER-goh YEH-soos: SEE-nee-teh EEL-lahm oot een DEE-em seh-pool-TOO-reh MEH-eh SER-vet EEL-lood', gloss: 'So Jesus said: Let her keep it for the day of my burial', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'in diem is for the day, looking toward that day. sepulturæ meæ is of my burial.',
        lines: [
          { form: 'in diem sepulturæ meæ', sound: 'een DEE-em seh-pool-TOO-reh MEH-eh', gloss: 'for the day of my burial', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Let her keep it',
        body: 'ut servet names what the letting is for. semper is always. non semper is the line about himself.',
        lines: [
          { form: 'Pauperes enim semper habetis vobiscum', sound: 'POW-peh-rehs EH-neem SEM-per HAH-beh-tees voh-BEES-koom', gloss: 'For the poor you always have with you' },
          { form: 'me autem non semper habetis', sound: 'meh OW-tem non SEM-per HAH-beh-tees', gloss: 'but me you do not always have' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say both lines.',
        lines: [
          { form: 'Sinite illam ut in diem sepulturæ meæ servet illud', sound: 'SEE-nee-teh EEL-lahm oot een DEE-em seh-pool-TOO-reh MEH-eh SER-vet EEL-lood', gloss: 'Let her keep it for the day of my burial' },
          { form: 'me autem non semper habetis', sound: 'meh OW-tem non SEM-per HAH-beh-tees', gloss: 'but me you do not always have' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Sinite illam ut servet illud mean?', answer: 'Let her keep it. ut with the subjunctive names what they allow.' },
      { prompt: 'What does me autem non semper habetis mean?', answer: 'But me you do not always have.' },
      { prompt: 'How do you say sepulturæ?', answer: 'seh-pool-TOO-reh. æ is eh.' },
    ],
  }
}

function becauseOfHim(): CourseLesson {
  return {
    slug: 'because-of-him',
    title: 'Because of him',
    aim: 'Hear propter illum as because of him.',
    practices: ['propter Jesum, because of Jesus', 'propter illum, because of him'],
    passage: { reference: 'John 12:9–11', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'Because of',
        body: 'propter takes the object form. propter Jesum is because of Jesus. propter illum is because of him, because of Lazarus. Many of the Jews were going away and believing in Jesus because of him. The chief priests planned to kill Lazarus also.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'A great crowd of the Jews knew he was there, and they came not only because of Jesus, but that they might see Lazarus.',
        lines: [
          { form: 'Cognovit ergo turba multa ex Judæis quia illic est', sound: 'koh-NYOH-veet ER-goh TOOR-bah MOOL-tah eks yoo-DEH-ees KWEE-ah EEL-leek est', gloss: 'So a great crowd of the Jews knew that he was there', note: 'gn is ny. æ is eh.' },
          { form: 'non propter Jesum tantum, sed ut Lazarum viderent', sound: 'non PROP-ter YEH-soom TAHN-toom, sed oot lah-DZAH-room vee-DEH-rent', gloss: 'not only because of Jesus, but that they might see Lazarus' },
        ],
      },
      {
        title: 'The words',
        body: 'The chief priests planned that they might kill Lazarus also.',
        lines: [
          { form: 'Cogitaverunt autem principes sacerdotum ut et Lazarum interficerent', sound: 'koh-jee-tah-VEH-roont OW-tem PREEN-chee-pehs sah-CHER-doh-toom oot et lah-DZAH-room een-ter-fee-CHEH-rent', gloss: 'But the chief priests planned that they might kill Lazarus also' },
        ],
      },
      {
        title: 'Because of',
        body: 'propter illum gives the reason they were leaving the Jews and believing in Jesus.',
        lines: [
          { form: 'quia multi propter illum abibant ex Judæis, et credebant in Jesum', sound: 'KWEE-ah MOOL-tee PROP-ter EEL-loom ah-BEE-bahnt eks yoo-DEH-ees, et kreh-DEH-bahnt een YEH-soom', gloss: 'because many, because of him, were going away from the Jews and believing in Jesus', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the reason.',
        lines: [
          { form: 'propter illum abibant ex Judæis, et credebant in Jesum', sound: 'PROP-ter EEL-loom ah-BEE-bahnt eks yoo-DEH-ees, et kreh-DEH-bahnt een YEH-soom', gloss: 'because of him they were going away from the Jews, and believing in Jesus' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does propter illum mean?', answer: 'Because of him. propter takes the object form.' },
      { prompt: 'What does ut Lazarum viderent mean?', answer: 'That they might see Lazarus.' },
      { prompt: 'How do you say Cognovit and Judæis?', answer: 'koh-NYOH-veet. gn is ny. yoo-DEH-ees. æ is eh.' },
    ],
  }
}

function doNotFear(): CourseLesson {
  return {
    slug: 'do-not-fear',
    title: 'Do not fear',
    aim: 'Hear Noli timere as Do not fear.',
    practices: ['Noli timere, filia Sion, Do not fear, daughter of Zion', 'benedictus qui venit in nomine Domini, blessed is he who comes in the name of the Lord'],
    passage: { reference: 'John 12:12–15', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'Do not fear',
        body: 'Noli with the infinitive is the singular command in the negative. Noli timere is Do not fear. filia Sion is the calling-form, daughter of Zion. The crowd took branches of palms and cried out as he came.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'On the next day a great crowd that had come to the feast, when they heard that Jesus was coming to Jerusalem, took branches of palms.',
        lines: [
          { form: 'In crastinum autem, turba multa quæ venerat ad diem festum', sound: 'een KRAHS-tee-noom OW-tem, TOOR-bah MOOL-tah kweh veh-NEH-raht ahd DEE-em FEHS-toom', gloss: 'On the next day, a great crowd that had come to the feast', note: 'æ is eh.' },
          { form: 'acceperunt ramos palmarum, et processerunt obviam ei', sound: 'aht-cheh-PEH-roont RAH-mohs pahl-MAH-room, et proh-chehs-SEH-roont OB-vee-ahm EH-ee', gloss: 'took branches of palms, and went out to meet him', note: 'cc before e is t-ch.' },
        ],
      },
      {
        title: 'The words',
        body: 'They cried, Hosanna. Blessed is he who comes in the name of the Lord, the king of Israel. He found a young donkey and sat upon it.',
        lines: [
          { form: 'Hosanna, benedictus qui venit in nomine Domini, rex Israël', sound: 'hoh-SAHN-nah, beh-neh-DEEK-toos kwee VEH-neet een NOH-mee-neh DOH-mee-nee, reks EES-rahël', gloss: 'Hosanna, blessed is he who comes in the name of the Lord, the king of Israel', href: '/lexicon/L0019' },
          { form: 'Et invenit Jesus asellum, et sedit super eum', sound: 'et EEN-veh-neet YEH-soos ah-SEL-loom, et SEH-deet SOO-per EH-oom', gloss: 'And Jesus found a young donkey, and sat upon it' },
        ],
      },
      {
        title: 'Do not fear',
        body: 'Noli timere is the command not to fear. filia is the one addressed. The king comes sitting on a donkey colt.',
        lines: [
          { form: 'Noli timere, filia Sion', sound: 'NOH-lee TEE-meh-reh, FEE-lee-ah SEE-on', gloss: 'Do not fear, daughter of Zion' },
          { form: 'ecce rex tuus venit sedens super pullum asinæ', sound: 'EHT-cheh reks TOO-oos VEH-neet SEH-dens SOO-per POOL-loom AH-see-neh', gloss: 'behold, your king comes sitting on a donkey colt', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the cry and the command.',
        lines: [
          { form: 'benedictus qui venit in nomine Domini', sound: 'beh-neh-DEEK-toos kwee VEH-neet een NOH-mee-neh DOH-mee-nee', gloss: 'blessed is he who comes in the name of the Lord' },
          { form: 'Noli timere, filia Sion', sound: 'NOH-lee TEE-meh-reh, FEE-lee-ah SEE-on', gloss: 'Do not fear, daughter of Zion' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Noli timere mean?', answer: 'Do not fear. Noli with the infinitive is the negative command.' },
      { prompt: 'What does benedictus qui venit in nomine Domini mean?', answer: 'Blessed is he who comes in the name of the Lord.' },
      { prompt: 'How do you say acceperunt and asinæ?', answer: 'aht-cheh-PEH-roont. cc before e is t-ch. AH-see-neh. æ is eh.' },
    ],
  }
}

function afterHim(): CourseLesson {
  return {
    slug: 'after-him',
    title: 'The world has gone after him',
    aim: 'Hear post eum as after him.',
    practices: ['post eum abiit, has gone after him', 'quando glorificatus est, when he was glorified'],
    passage: { reference: 'John 12:16–19', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'After him',
        body: 'post takes the object form. post eum is after him. The whole world has gone after him. The disciples did not know these things at first. When Jesus was glorified, they remembered that these things were written about him.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'His disciples did not know these things at first. When Jesus was glorified, then they remembered.',
        lines: [
          { form: 'Hæc non cognoverunt discipuli ejus primum', sound: 'hek non koh-nyoh-VEH-roont dee-SHEE-poo-lee EH-yoos PREE-moom', gloss: 'These things his disciples did not know at first', note: 'gn is ny. sc before i is sh.' },
          { form: 'sed quando glorificatus est Jesus, tunc recordati sunt quia hæc erant scripta de eo', sound: 'sed KWAHN-doh gloh-ree-fee-KAH-toos est YEH-soos, toonk reh-kor-DAH-tee soont KWEE-ah hek EH-rahnt SKREEP-tah deh EH-oh', gloss: 'but when Jesus was glorified, then they remembered that these things were written about him', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'The crowd that was with him when he called Lazarus from the tomb bore witness. Therefore the crowd came to meet him.',
        lines: [
          { form: 'quando Lazarum vocavit de monumento, et suscitavit eum a mortuis', sound: 'KWAHN-doh lah-DZAH-room voh-KAH-veet deh moh-noo-MEN-toh, et soo-shee-TAH-veet EH-oom ah MOR-too-ees', gloss: 'when he called Lazarus from the tomb, and raised him from the dead' },
          { form: 'quia audierunt fecisse hoc signum', sound: 'KWEE-ah ow-dee-EH-roont feh-CHEES-seh hok SEE-nyoom', gloss: 'because they heard that he had done this sign', note: 'gn is ny.' },
        ],
      },
      {
        title: 'After him',
        body: 'post eum is the path of the world. The Pharisees say they are gaining nothing.',
        lines: [
          { form: 'Videtis quia nihil proficimus?', sound: 'VEE-deh-tees KWEE-ah NEE-heel proh-FEE-chee-moos?', gloss: 'Do you see that we are gaining nothing?' },
          { form: 'ecce mundus totus post eum abiit', sound: 'EHT-cheh MOON-doos TOH-toos post EH-oom AH-bee-eet', gloss: 'behold, the whole world has gone after him' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the complaint.',
        lines: [
          { form: 'ecce mundus totus post eum abiit', sound: 'EHT-cheh MOON-doos TOH-toos post EH-oom AH-bee-eet', gloss: 'behold, the whole world has gone after him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does post eum abiit mean?', answer: 'He has gone after him. post takes the object form.' },
      { prompt: 'What does quando glorificatus est mean?', answer: 'When he was glorified.' },
      { prompt: 'How do you say cognoverunt and signum?', answer: 'koh-nyoh-VEH-roont. gn is ny. SEE-nyoom. gn is ny.' },
    ],
  }
}

function weWishToSee(): CourseLesson {
  return {
    slug: 'we-wish-to-see',
    title: 'We wish to see',
    aim: 'Hear volumus Jesum videre as we wish to see Jesus.',
    practices: ['volumus Jesum videre, we wish to see Jesus', 'ut adorarent, that they might worship'],
    passage: { reference: 'John 12:20–22', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'We wish to see',
        body: 'volumus takes the infinitive videre. We wish to see Jesus. Jesum is the object form. Some Gentiles had come up to worship at the feast. They came to Philip, who was from Bethsaida of Galilee.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'There were some Gentiles, of those who had come up to worship on the feast day.',
        lines: [
          { form: 'Erant autem quidam gentiles, ex his qui ascenderant ut adorarent in die festo', sound: 'EH-rahnt OW-tem KWEE-dahm JEN-tee-lehs, eks ees kwee ah-shen-DEH-rahnt oot ah-doh-RAH-rent een DEE-eh FEHS-toh', gloss: 'Now there were some Gentiles, of those who had come up to worship on the feast day' },
        ],
      },
      {
        title: 'The words',
        body: 'They came to Philip, of Bethsaida of Galilee, and asked him.',
        lines: [
          { form: 'accesserunt ad Philippum, qui erat a Bethsaida Galilææ', sound: 'aht-chehs-SEH-roont ahd fee-LEEP-poom, kwee EH-raht ah beth-SAH-ee-dah gah-lee-LEH-eh', gloss: 'they came to Philip, who was from Bethsaida of Galilee', note: 'ph is f. æ is eh.' },
          { form: 'Domine, volumus Jesum videre', sound: 'DOH-mee-neh, VOH-loo-moos YEH-soom VEE-deh-reh', gloss: 'Sir, we wish to see Jesus', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'We wish to see',
        body: 'videre is the infinitive after volumus. Philip tells Andrew, and the two tell Jesus.',
        lines: [
          { form: 'volumus Jesum videre', sound: 'VOH-loo-moos YEH-soom VEE-deh-reh', gloss: 'we wish to see Jesus' },
          { form: 'Andreas rursum et Philippus dixerunt Jesu', sound: 'AHN-dreh-ahs ROOR-soom et fee-LEEP-poos deek-SEH-roont YEH-soo', gloss: 'Andrew again and Philip told Jesus' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the request.',
        lines: [
          { form: 'Domine, volumus Jesum videre', sound: 'DOH-mee-neh, VOH-loo-moos YEH-soom VEE-deh-reh', gloss: 'Sir, we wish to see Jesus' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does volumus Jesum videre mean?', answer: 'We wish to see Jesus. videre is the infinitive.' },
      { prompt: 'What does ut adorarent mean?', answer: 'That they might worship.' },
      { prompt: 'How do you say Galilææ and Philippum?', answer: 'gah-lee-LEH-eh. æ is eh. fee-LEEP-poom. ph is f.' },
    ],
  }
}

function unlessAGrain(): CourseLesson {
  return {
    slug: 'unless-a-grain',
    title: 'Unless a grain dies',
    aim: 'Hear nisi mortuum fuerit as unless it has died.',
    practices: ['nisi granum frumenti mortuum fuerit, unless a grain of wheat has died', 'qui amat animam suam, perdet eam, he who loves his life will lose it'],
    passage: { reference: 'John 12:23–26', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'Unless it has died',
        body: 'fuerit is future perfect. nisi mortuum fuerit is unless it has died. If it has died, it bears much fruit. If it has not, it remains alone. The hour has come that the Son of Man should be glorified.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The hour has come that the Son of Man should be glorified.',
        lines: [
          { form: 'Venit hora, ut clarificetur Filius hominis', sound: 'VEH-neet HOH-rah, oot klah-ree-fee-CHEH-toor FEE-lee-oos HOH-mee-nees', gloss: 'The hour has come, that the Son of Man should be glorified', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'The words',
        body: 'He who loves his life will lose it. He who hates his life in this world keeps it unto eternal life. If anyone serves him, let him follow.',
        lines: [
          { form: 'Qui amat animam suam, perdet eam', sound: 'kwee AH-maht AH-nee-mahm SOO-ahm, PER-det EH-ahm', gloss: 'He who loves his life will lose it', href: '/lexicon/L0016' },
          { form: 'et qui odit animam suam in hoc mundo, in vitam æternam custodit eam', sound: 'et kwee OH-deet AH-nee-mahm SOO-ahm een hok MOON-doh, een VEE-tahm eh-TER-nahm KOOS-toh-deet EH-ahm', gloss: 'and he who hates his life in this world keeps it unto eternal life', note: 'æ is eh.', href: '/lexicon/L0016' },
          { form: 'Si quis mihi ministrat, me sequatur', sound: 'see kwees MEE-hee mee-NEES-traht, meh seh-KWAH-toor', gloss: 'If anyone serves me, let him follow me' },
        ],
      },
      {
        title: 'Unless it has died',
        body: 'The grain falls into the earth. Unless it has died, it remains alone. If it has died, it bears much fruit.',
        lines: [
          { form: 'nisi granum frumenti cadens in terram, mortuum fuerit', sound: 'NEE-see GRAH-noom froo-MEN-tee KAH-dens een TER-rahm, MOR-too-oom FOO-eh-reet', gloss: 'unless a grain of wheat falling into the earth has died' },
          { form: 'ipsum solum manet', sound: 'EEP-soom SOH-loom MAH-net', gloss: 'it remains alone' },
          { form: 'si autem mortuum fuerit, multum fructum affert', sound: 'see OW-tem MOR-too-oom FOO-eh-reet, MOOL-toom FROOK-toom AHF-fert', gloss: 'but if it has died, it bears much fruit' },
        ],
      },
      {
        title: 'Say it again',
        body: 'The Father will honor the one who serves.',
        lines: [
          { form: 'Si quis mihi ministraverit, honorificabit eum Pater meus', sound: 'see kwees MEE-hee mee-nees-TRAH-veh-reet, hoh-noh-ree-fee-KAH-beet EH-oom PAH-ter MEH-oos', gloss: 'If anyone serves me, my Father will honor him', href: '/lexicon/L0031' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does nisi mortuum fuerit mean?', answer: 'Unless it has died. fuerit is future perfect.' },
      { prompt: 'What does qui amat animam suam, perdet eam mean?', answer: 'He who loves his life will lose it.' },
      { prompt: 'How do you say æternam and Filius?', answer: 'eh-TER-nahm. æ is eh. FEE-lee-oos.' },
    ],
  }
}

function glorifyYourName(): CourseLesson {
  return {
    slug: 'glorify-your-name',
    title: 'Glorify your name',
    aim: 'Hear clarifica, clarificavi, clarificabo as glorify, I have glorified, I will glorify.',
    practices: ['clarifica nomen tuum, glorify your name', 'clarificavi, et iterum clarificabo, I have glorified, and I will glorify again'],
    passage: { reference: 'John 12:27–28', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'Glorify',
        body: 'clarifica is the command. clarificavi is the finished past, I have glorified. clarificabo is the future, I will glorify. The voice came from heaven. His soul is troubled, and he asks what he should say.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Now my soul is troubled. And what shall I say? Father, save me from this hour.',
        lines: [
          { form: 'Nunc anima mea turbata est', sound: 'noonk AH-nee-mah MEH-ah toor-BAH-tah est', gloss: 'Now my soul is troubled', href: '/lexicon/L0016' },
          { form: 'Et quid dicam? Pater, salvifica me ex hac hora', sound: 'et kweed DEE-kahm? PAH-ter, sahl-VEE-fee-kah meh eks hahk HOH-rah', gloss: 'And what shall I say? Father, save me from this hour', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'The words',
        body: 'For this he came to this hour. He asks the Father to glorify his name.',
        lines: [
          { form: 'Sed propterea veni in horam hanc', sound: 'sed prop-TEH-reh-ah VEH-nee een HOH-rahm hahnk', gloss: 'But for this I came to this hour' },
          { form: 'Pater, clarifica nomen tuum', sound: 'PAH-ter, klah-REE-fee-kah NOH-men TOO-oom', gloss: 'Father, glorify your name', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Glorify',
        body: 'The voice from heaven answers in two times. The past is finished. The future is still to come.',
        lines: [
          { form: 'Venit ergo vox de cælo', sound: 'VEH-neet ER-goh voks deh CHEH-loh', gloss: 'So a voice came from heaven', note: 'c before æ is ch, and æ is eh.' },
          { form: 'Et clarificavi, et iterum clarificabo', sound: 'et klah-ree-FEE-kah-vee, et EE-teh-room klah-ree-fee-KAH-boh', gloss: 'I have glorified, and I will glorify again' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the answer.',
        lines: [
          { form: 'clarifica nomen tuum', sound: 'klah-REE-fee-kah NOH-men TOO-oom', gloss: 'glorify your name' },
          { form: 'Et clarificavi, et iterum clarificabo', sound: 'et klah-ree-FEE-kah-vee, et EE-teh-room klah-ree-fee-KAH-boh', gloss: 'I have glorified, and I will glorify again' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the difference between clarifica, clarificavi, and clarificabo?', answer: 'clarifica is the command, glorify. clarificavi is I have glorified. clarificabo is I will glorify.' },
      { prompt: 'What does Nunc anima mea turbata est mean?', answer: 'Now my soul is troubled.' },
      { prompt: 'How do you say cælo?', answer: 'CHEH-loh. c before æ is ch, and æ is eh.' },
    ],
  }
}

function liftedFromTheEarth(): CourseLesson {
  return {
    slug: 'lifted-from-the-earth',
    title: 'Lifted from the earth',
    aim: 'Hear si exaltatus fuero as if I am lifted up.',
    practices: ['si exaltatus fuero a terra, if I am lifted up from the earth', 'omnia traham ad meipsum, I will draw all things to myself'],
    passage: { reference: 'John 12:29–33', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'If I am lifted up',
        body: 'fuero is future perfect, and exaltatus is the passive participle. si exaltatus fuero is if I have been lifted up, if I am lifted up. traham is the future, I will draw. He was saying this to signify by what death he was going to die.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The crowd that stood and heard said it was thunder. Others said an angel spoke to him.',
        lines: [
          { form: 'Turba ergo, quæ stabat, et audierat, dicebat tonitruum esse factum', sound: 'TOOR-bah ER-goh, kweh STAH-baht, et ow-dee-EH-raht, dee-CHEH-baht toh-NEE-troo-oom ES-seh FAHK-toom', gloss: 'So the crowd that stood and heard said that it was thunder', note: 'æ is eh.' },
          { form: 'Alii dicebant: Angelus ei locutus est', sound: 'AH-lee-ee dee-CHEH-bahnt: AHN-jeh-loos EH-ee loh-KOO-toos est', gloss: 'Others said: An angel spoke to him', href: '/lexicon/L0036' },
        ],
      },
      {
        title: 'The words',
        body: 'This voice came for them. Now is the judgment of the world. Now the ruler of this world will be cast out.',
        lines: [
          { form: 'Non propter me hæc vox venit, sed propter vos', sound: 'non PROP-ter meh hek voks VEH-neet, sed PROP-ter vohs', gloss: 'This voice did not come for me, but for you', note: 'æ is eh.' },
          { form: 'Nunc judicium est mundi: nunc princeps hujus mundi ejicietur foras', sound: 'noonk yoo-DEE-chee-oom est MOON-dee: noonk PREEN-cheps HOO-yoos MOON-dee eh-yee-chee-EH-toor FOH-rahs', gloss: 'Now is the judgment of the world: now the ruler of this world will be cast out', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'If I am lifted up',
        body: 'fuero looks at the lifting as complete. traham is what he will do then. He will draw all things to himself.',
        lines: [
          { form: 'Et ego, si exaltatus fuero a terra, omnia traham ad meipsum', sound: 'et EH-goh, see ek-sahl-TAH-toos FOO-eh-roh ah TER-rah, OM-nee-ah TRAH-hahm ahd meh-EEP-soom', gloss: 'And I, if I am lifted up from the earth, will draw all things to myself' },
        ],
      },
      {
        title: 'Say it again',
        body: 'He was signifying by what death he was going to die.',
        lines: [
          { form: 'significans qua morte esset moriturus', sound: 'see-NYEE-fee-kahns kwah MOR-teh EHS-set moh-REE-too-roos', gloss: 'signifying by what death he was going to die' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does si exaltatus fuero a terra mean?', answer: 'If I am lifted up from the earth. fuero is future perfect.' },
      { prompt: 'What does omnia traham ad meipsum mean?', answer: 'I will draw all things to myself.' },
      { prompt: 'How do you say judicium and ejicietur?', answer: 'yoo-DEE-chee-oom. c before i is ch. eh-yee-CHEE-eh-toor.' },
    ],
  }
}

function whileYouHaveTheLight(): CourseLesson {
  return {
    slug: 'while-you-have-the-light',
    title: 'While you have the light',
    aim: 'Hear dum lucem habetis as while you have the light.',
    practices: ['dum lucem habetis, while you have the light', 'ut filii lucis sitis, that you may be sons of light'],
    passage: { reference: 'John 12:34–36', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'While you have',
        body: 'dum with the indicative habetis means while you have the light. The having is the time of the walking and of the believing. ut filii lucis sitis is the purpose, that you may be sons of light. sitis is subjunctive. quo vadat is an indirect question: where he is going.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The crowd has heard from the law that the Christ remains forever. How then does he say the Son of Man must be lifted up?',
        lines: [
          { form: 'Nos audivimus ex lege, quia Christus manet in æternum', sound: 'nohs ow-DEE-vee-moos eks LEH-jeh, KWEE-ah KREE-stoos MAH-net een eh-TER-noom', gloss: 'We have heard from the law that the Christ remains forever', note: 'æ is eh.', href: '/lexicon/L0017' },
          { form: 'Oportet exaltari Filium hominis', sound: 'oh-POR-tet ek-SAHL-tah-ree FEE-lee-oom HOH-mee-nees', gloss: 'The Son of Man must be lifted up', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'The words',
        body: 'Yet a little while the light is among you. Walk while you have the light, so that the darkness does not overtake you.',
        lines: [
          { form: 'Adhuc modicum, lumen in vobis est', sound: 'AHD-hook MOH-dee-koom, LOO-men een VOH-bees est', gloss: 'Yet a little while, the light is among you' },
          { form: 'Ambulate dum lucem habetis, ut non vos tenebræ comprehendant', sound: 'ahm-BOO-lah-teh doom LOO-chem HAH-beh-tees, oot non vohs TEH-neh-breh kom-preh-HEN-dahnt', gloss: 'Walk while you have the light, so that the darkness does not overtake you', note: 'æ is eh.' },
        ],
      },
      {
        title: 'While you have',
        body: 'dum lucem habetis sets the time. The one who walks in the darkness does not know where he is going. quo vadat is subjunctive.',
        lines: [
          { form: 'et qui ambulat in tenebris, nescit quo vadat', sound: 'et kwee AHM-boo-laht een TEH-neh-brees, NEH-sheet kwoh VAH-daht', gloss: 'and he who walks in the darkness does not know where he is going', note: 'sc before i is sh.' },
          { form: 'Dum lucem habetis, credite in lucem, ut filii lucis sitis', sound: 'doom LOO-chem HAH-beh-tees, KREH-dee-teh een LOO-chem, oot FEE-lee-ee LOO-chees SEE-tees', gloss: 'While you have the light, believe in the light, that you may be sons of light', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'Say it again',
        body: 'He said these things, and went away and hid himself from them.',
        lines: [
          { form: 'Hæc locutus est Jesus, et abiit et abscondit se ab eis', sound: 'hek loh-KOO-toos est YEH-soos, et AH-bee-eet et ahbs-KON-deet seh ahb EH-ees', gloss: 'Jesus said these things, and went away and hid himself from them' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does dum lucem habetis mean?', answer: 'While you have the light. dum takes the indicative.' },
      { prompt: 'What does ut filii lucis sitis mean?', answer: 'That you may be sons of light.' },
      { prompt: 'How do you say tenebræ and nescit?', answer: 'TEH-neh-breh. æ is eh. NEH-sheet. sc before i is sh.' },
    ],
  }
}

function heBlindedTheirEyes(): CourseLesson {
  return {
    slug: 'he-blinded-their-eyes',
    title: 'He blinded their eyes',
    aim: 'Hear ut non videant as that they should not see.',
    practices: ['Excæcavit oculos eorum, he blinded their eyes', 'ut sermo impleretur, that the word might be fulfilled'],
    passage: { reference: 'John 12:37–41', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'That they should not see',
        body: 'ut non videant follows the blinding as its result. They do not see with their eyes, and they do not understand with the heart. ut sermo impleretur is the purpose of the unbelief: that the word of Isaiah might be fulfilled. He said these things when he saw his glory.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Though he had done so many signs before them, they did not believe in him, that the word of Isaiah the prophet might be fulfilled.',
        lines: [
          { form: 'Cum autem tanta signa fecisset coram eis, non credebant in eum', sound: 'koom OW-tem TAHN-tah SEE-nyah feh-CHEES-set KOH-rahm EH-ees, non kreh-DEH-bahnt een EH-oom', gloss: 'Though he had done so many signs before them, they did not believe in him', note: 'gn is ny.' },
          { form: 'ut sermo Isaiæ prophetæ impleretur', sound: 'oot SER-moh ee-SAH-ee-eh PROH-feh-teh eem-pleh-REH-toor', gloss: 'that the word of Isaiah the prophet might be fulfilled', note: 'æ is eh.', href: '/lexicon/L0039' },
        ],
      },
      {
        title: 'The words',
        body: 'Lord, who has believed our report? And to whom has the arm of the Lord been revealed? Therefore they could not believe.',
        lines: [
          { form: 'Domine, quis credidit auditui nostro?', sound: 'DOH-mee-neh, kwees KREH-dee-deet ow-DEE-too-ee NOHS-troh?', gloss: 'Lord, who has believed our report?', href: '/lexicon/L0019' },
          { form: 'et brachium Domini cui revelatum est?', sound: 'et BRAH-kee-oom DOH-mee-nee KOO-ee reh-veh-LAH-toom est?', gloss: 'and to whom has the arm of the Lord been revealed?', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'That they should not see',
        body: 'He blinded their eyes and hardened their heart, with this result: that they should not see, and should not understand, and be converted, and he should heal them.',
        lines: [
          { form: 'Excæcavit oculos eorum, et induravit cor eorum', sound: 'eks-cheh-KAH-veet OH-koo-lohs eh-OH-room, et een-doo-RAH-veet kor eh-OH-room', gloss: 'He blinded their eyes, and hardened their heart', note: 'c before æ is ch, and æ is eh.' },
          { form: 'ut non videant oculis, et non intelligant corde', sound: 'oot non VEE-deh-ahnt OH-koo-lees, et non een-TEL-lee-gahnt KOR-deh', gloss: 'that they should not see with their eyes, and not understand with their heart' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Isaiah said these things when he saw his glory.',
        lines: [
          { form: 'Hæc dixit Isaias, quando vidit gloriam ejus', sound: 'hek DEEK-seet ee-SAH-ee-ahs, KWAHN-doh VEE-deet GLOH-ree-ahm EH-yoos', gloss: 'Isaiah said these things when he saw his glory', href: '/lexicon/L0034' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut non videant oculis mean?', answer: 'That they should not see with their eyes. ut with the subjunctive gives the result.' },
      { prompt: 'What does ut sermo impleretur mean?', answer: 'That the word might be fulfilled.' },
      { prompt: 'How do you say Excæcavit and Isaiæ?', answer: 'eks-cheh-KAH-veet. c before æ is ch. ee-SAH-ee-eh. æ is eh.' },
    ],
  }
}

function theGloryOfMen(): CourseLesson {
  return {
    slug: 'the-glory-of-men',
    title: 'The glory of men',
    aim: 'Hear magis quam as more than.',
    practices: ['gloriam hominum magis quam gloriam Dei, the glory of men more than the glory of God', 'ut e synagoga non ejicerentur, so that they would not be put out of the synagogue'],
    passage: { reference: 'John 12:42–43', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'More than',
        body: 'magis quam is more than. They loved the glory of men more than the glory of God. Many of the rulers believed, and because of the Pharisees they did not confess, so that they would not be put out of the synagogue.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Nevertheless many of the rulers believed in him. Because of the Pharisees they did not confess.',
        lines: [
          { form: 'Verumtamen et ex principibus multi crediderunt in eum', sound: 'veh-ROOM-tah-men et eks preen-CHEE-pee-boos MOOL-tee kreh-dee-DEH-roont een EH-oom', gloss: 'Nevertheless many of the rulers also believed in him' },
          { form: 'sed propter pharisæos non confitebantur', sound: 'sed PROP-ter fah-ree-SEH-ohs non kon-fee-teh-BAHN-toor', gloss: 'but because of the Pharisees they did not confess', note: 'ph is f. æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'The purpose of the silence is that they would not be cast out of the synagogue.',
        lines: [
          { form: 'ut e synagoga non ejicerentur', sound: 'oot eh see-NAH-goh-gah non eh-yee-cheh-REN-toor', gloss: 'so that they would not be put out of the synagogue', note: 'c before e is ch.' },
        ],
      },
      {
        title: 'More than',
        body: 'magis is more. quam is than. The glory of men stands on one side, the glory of God on the other.',
        lines: [
          { form: 'Dilexerunt enim gloriam hominum magis quam gloriam Dei', sound: 'dee-lek-SEH-roont EH-neem GLOH-ree-ahm HOH-mee-noom MAH-jees kwahm GLOH-ree-ahm DEH-ee', gloss: 'For they loved the glory of men more than the glory of God', href: '/lexicon/L0034' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say what they loved.',
        lines: [
          { form: 'gloriam hominum magis quam gloriam Dei', sound: 'GLOH-ree-ahm HOH-mee-noom MAH-jees kwahm GLOH-ree-ahm DEH-ee', gloss: 'the glory of men more than the glory of God', href: '/lexicon/L0020' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does magis quam mean?', answer: 'More than.' },
      { prompt: 'What does Dilexerunt enim gloriam hominum magis quam gloriam Dei mean?', answer: 'For they loved the glory of men more than the glory of God.' },
      { prompt: 'How do you say pharisæos and ejicerentur?', answer: 'fah-ree-SEH-ohs. ph is f, and æ is eh. eh-yee-cheh-REN-toor. c before e is ch.' },
    ],
  }
}

function iHaveComeAsLight(): CourseLesson {
  return {
    slug: 'i-have-come-as-light',
    title: 'I have come as light',
    aim: 'Hear ut non maneat as that he may not remain.',
    practices: ['Ego lux in mundum veni, I have come as a light into the world', 'ut in tenebris non maneat, that he may not remain in darkness'],
    passage: { reference: 'John 12:44–47', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'That he may not remain',
        body: 'ut non maneat is purpose. He came as light into the world so that everyone who believes in him may not remain in darkness. He who believes in him believes in the one who sent him. He did not come to judge the world, but to save it.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'He who believes in him does not believe in him, but in him who sent him. He who sees him sees him who sent him.',
        lines: [
          { form: 'Qui credit in me, non credit in me, sed in eum qui misit me', sound: 'kwee KREH-deet een meh, non KREH-deet een meh, sed een EH-oom kwee MEE-seet meh', gloss: 'He who believes in me does not believe in me, but in him who sent me' },
          { form: 'Et qui videt me, videt eum qui misit me', sound: 'et kwee VEE-det meh, VEE-det EH-oom kwee MEE-seet meh', gloss: 'And he who sees me sees him who sent me' },
        ],
      },
      {
        title: 'The words',
        body: 'If anyone hears his words and does not keep them, he does not judge him.',
        lines: [
          { form: 'Et si quis audierit verba mea, et non custodierit, ego non judico eum', sound: 'et see kwees ow-DEE-eh-reet VER-bah MEH-ah, et non koos-toh-DEE-eh-reet, EH-goh non YOO-dee-koh EH-oom', gloss: 'And if anyone hears my words and does not keep them, I do not judge him' },
        ],
      },
      {
        title: 'That he may not remain',
        body: 'ut non maneat names why he came. The saving of the world is the other purpose.',
        lines: [
          { form: 'Ego lux in mundum veni, ut omnis qui credit in me, in tenebris non maneat', sound: 'EH-goh looks een MOON-doom VEH-nee, oot OM-nees kwee KREH-deet een meh, een TEH-neh-brees non MAH-neh-aht', gloss: 'I have come as a light into the world, that everyone who believes in me may not remain in darkness' },
          { form: 'non enim veni ut judicem mundum, sed ut salvificem mundum', sound: 'non EH-neem VEH-nee oot YOO-dee-chem MOON-doom, sed oot sahl-VEE-fee-chem MOON-doom', gloss: 'for I did not come to judge the world, but to save the world', note: 'c before i is ch.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say why he came.',
        lines: [
          { form: 'ut omnis qui credit in me, in tenebris non maneat', sound: 'oot OM-nees kwee KREH-deet een meh, een TEH-neh-brees non MAH-neh-aht', gloss: 'that everyone who believes in me may not remain in darkness' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut in tenebris non maneat mean?', answer: 'That he may not remain in darkness. ut with the subjunctive gives the purpose.' },
      { prompt: 'What does non enim veni ut judicem mundum mean?', answer: 'For I did not come to judge the world.' },
      { prompt: 'How do you say judicem?', answer: 'YOO-dee-chem. c before i is ch.' },
    ],
  }
}

function theWordWillJudge(): CourseLesson {
  return {
    slug: 'the-word-will-judge',
    title: 'The word will judge',
    aim: 'Hear quid dicam et quid loquar as what I should say and what I should speak.',
    practices: ['quid dicam et quid loquar, what I should say and what I should speak', 'sermo ille judicabit eum, that word will judge him'],
    passage: { reference: 'John 12:48–50', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'What I should say',
        body: 'quid dicam and quid loquar are indirect questions, so the verbs are subjunctive. The Father gave him a command, what he should say and what he should speak. The word which he has spoken will judge the one who rejects him, on the last day.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'He who rejects him and does not receive his words has one who judges him. The word he has spoken will judge him on the last day.',
        lines: [
          { form: 'Qui spernit me et non accipit verba mea, habet qui judicet eum', sound: 'kwee SPER-neet meh et non AHT-chee-peet VER-bah MEH-ah, HAH-bet kwee YOO-dee-chet EH-oom', gloss: 'He who rejects me and does not receive my words has one who judges him', note: 'cc before i is t-ch.' },
          { form: 'Sermo quem locutus sum, ille judicabit eum in novissimo die', sound: 'SER-moh kwem loh-KOO-toos soom, EEL-leh yoo-dee-KAH-beet EH-oom een noh-VEES-see-moh DEE-eh', gloss: 'The word which I have spoken, that will judge him on the last day', href: '/lexicon/L0039' },
        ],
      },
      {
        title: 'The words',
        body: 'He has not spoken from himself. The Father who sent him gave him the command.',
        lines: [
          { form: 'Quia ego ex meipso non sum locutus', sound: 'KWEE-ah EH-goh eks meh-EEP-soh non soom loh-KOO-toos', gloss: 'Because I have not spoken from myself' },
        ],
      },
      {
        title: 'What I should say',
        body: 'The Father gave the command. dicam and loquar ask what that command contains. The word will judge.',
        lines: [
          { form: 'Pater, ipse mihi mandatum dedit quid dicam et quid loquar', sound: 'PAH-ter, EEP-seh MEE-hee mahn-DAH-toom DEH-deet kweed DEE-kahm et kweed LOH-kwahr', gloss: 'The Father himself gave me a command, what I should say and what I should speak', href: '/lexicon/L0031' },
          { form: 'Sermo quem locutus sum, ille judicabit eum in novissimo die', sound: 'SER-moh kwem loh-KOO-toos soom, EEL-leh yoo-dee-KAH-beet EH-oom een noh-VEES-see-moh DEE-eh', gloss: 'The word which I have spoken, that will judge him on the last day', href: '/lexicon/L0039' },
        ],
      },
      {
        title: 'Say it again',
        body: 'His command is eternal life. He speaks as the Father has told him.',
        lines: [
          { form: 'scio quia mandatum ejus vita æterna est', sound: 'SHEE-oh KWEE-ah mahn-DAH-toom EH-yoos VEE-tah eh-TER-nah est', gloss: 'I know that his command is eternal life', note: 'sc before i is sh. æ is eh.' },
          { form: 'sicut dixit mihi Pater, sic loquor', sound: 'SEE-koot DEEK-seet MEE-hee PAH-ter, seek LOH-kwor', gloss: 'as the Father has told me, so I speak', href: '/lexicon/L0031' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quid dicam et quid loquar mean?', answer: 'What I should say and what I should speak. The indirect questions take the subjunctive.' },
      { prompt: 'What does Sermo quem locutus sum, ille judicabit eum mean?', answer: 'The word which I have spoken, that will judge him.' },
      { prompt: 'How do you say accipit and æterna?', answer: 'AHT-chee-peet. cc before i is t-ch. eh-TER-nah. æ is eh.' },
    ],
  }
}

function toTheEnd(): CourseLesson {
  return {
    slug: 'to-the-end',
    title: 'To the end',
    aim: 'Hear in finem dilexit eos as he loved them to the end.',
    practices: ['in finem dilexit eos, he loved them to the end', 'ad Patrem, to the Father'],
    passage: { reference: 'John 13:1–4', href: john13 },
    status: 'ready',
    notes: [
      {
        title: 'To the end',
        body: 'in finem is to the end. He loved his own, who were in the world, to the end. ad Patrem is to the Father, the object form. a Deo is from God, the from-form. He rises from supper, lays aside his garments, and girds himself.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Before the feast of the Passover, Jesus, knowing that his hour had come to pass from this world to the Father, loved his own to the end.',
        lines: [
          { form: 'Ante diem festum Paschæ', sound: 'AHN-teh DEE-em FEHS-toom PAHS-keh', gloss: 'Before the feast day of the Passover', note: 'æ is eh.' },
          { form: 'ut transeat ex hoc mundo ad Patrem', sound: 'oot TRAHN-seh-aht eks hok MOON-doh ahd PAH-trem', gloss: 'that he should pass from this world to the Father', href: '/lexicon/L0031' },
          { form: 'cum dilexisset suos, qui erant in mundo, in finem dilexit eos', sound: 'koom dee-lek-SEES-set SOO-ohs, kwee EH-rahnt een MOON-doh, een FEE-nem dee-LEK-seet EH-ohs', gloss: 'when he had loved his own who were in the world, he loved them to the end' },
        ],
      },
      {
        title: 'The words',
        body: 'Supper having been made, the devil had already put it into the heart that Judas should betray him. The Father had given all things into his hands.',
        lines: [
          { form: 'Et cœna facta', sound: 'et CHEH-nah FAHK-tah', gloss: 'And supper having been made', note: 'œ is eh. c before œ is ch.' },
          { form: 'sciens quia omnia dedit ei Pater in manus', sound: 'SHEE-ens KWEE-ah OM-nee-ah DEH-deet EH-ee PAH-ter een MAH-noos', gloss: 'knowing that the Father had given all things into his hands', note: 'sc before i is sh.', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'To the end',
        body: 'in finem names how far the love goes. a Deo is the source. ad Deum is the goal.',
        lines: [
          { form: 'quia a Deo exivit, et ad Deum vadit', sound: 'KWEE-ah ah DEH-oh ek-SEE-veet, et ahd DEH-oom VAH-deet', gloss: 'that he had come from God and is going to God', href: '/lexicon/L0020' },
          { form: 'in finem dilexit eos', sound: 'een FEE-nem dee-LEK-seet EH-ohs', gloss: 'he loved them to the end' },
        ],
      },
      {
        title: 'Say it again',
        body: 'He rises from supper and girds himself.',
        lines: [
          { form: 'surgit a cœna, et ponit vestimenta sua', sound: 'SOOR-jeet ah CHEH-nah, et POH-neet vehs-tee-MEN-tah SOO-ah', gloss: 'he rises from supper, and lays aside his garments', note: 'œ is eh.' },
          { form: 'et cum accepisset linteum, præcinxit se', sound: 'et koom aht-cheh-PEES-set LEEN-teh-oom, preh-CHEENK-seet seh', gloss: 'and when he had taken a linen cloth, he girded himself', note: 'æ is eh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does in finem dilexit eos mean?', answer: 'He loved them to the end.' },
      { prompt: 'What does a Deo exivit, et ad Deum vadit mean?', answer: 'He had come from God and is going to God. a takes the from-form. ad takes the object form.' },
      { prompt: 'How do you say Paschæ and cœna?', answer: 'PAHS-keh. æ is eh. CHEH-nah. c before œ is ch.' },
    ],
  }
}

function youWashMyFeet(): CourseLesson {
  return {
    slug: 'you-wash-my-feet',
    title: 'Do you wash my feet?',
    aim: 'Hear tu mihi lavas pedes as do you wash my feet?',
    practices: ['tu mihi lavas pedes, do you wash my feet for me', 'scies autem postea, but you will know afterward'],
    passage: { reference: 'John 13:5–7', href: john13 },
    status: 'ready',
    notes: [
      {
        title: 'For me',
        body: 'mihi is the to-form, for me. tu mihi lavas pedes is do you wash my feet for me. He pours water into a basin and begins to wash the disciples feet and to dry them with the linen cloth with which he was girded.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Then he pours water into the basin and begins to wash the disciples feet.',
        lines: [
          { form: 'Deinde mittit aquam in pelvim, et cœpit lavare pedes discipulorum', sound: 'deh-EEN-deh MEET-teet AH-kwahm een PEL-veem, et CHEH-peet lah-VAH-reh PEH-dehs dee-shee-poo-LOH-room', gloss: 'Then he pours water into the basin, and began to wash the disciples feet', note: 'œ is eh. sc before i is sh.' },
          { form: 'et extergere linteo, quo erat præcinctus', sound: 'et eks-TER-jeh-reh LEEN-teh-oh, kwoh EH-raht preh-CHEENK-toos', gloss: 'and to dry them with the linen cloth with which he was girded', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'He comes to Simon Peter. What Jesus does, Peter does not know now.',
        lines: [
          { form: 'Venit ergo ad Simonem Petrum', sound: 'VEH-neet ER-goh ahd SEE-moh-nem PEH-troom', gloss: 'So he comes to Simon Peter' },
          { form: 'Quod ego facio, tu nescis modo', sound: 'kwod EH-goh FAH-chee-oh, too NEH-shees MOH-doh', gloss: 'What I do, you do not know now', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'For me',
        body: 'mihi names the person for whom the washing is done. scies is the future: you will know afterward.',
        lines: [
          { form: 'Domine, tu mihi lavas pedes?', sound: 'DOH-mee-neh, too MEE-hee LAH-vahs PEH-dehs?', gloss: 'Lord, do you wash my feet?', href: '/lexicon/L0019' },
          { form: 'scies autem postea', sound: 'SHEE-ehs OW-tem POHS-teh-ah', gloss: 'but you will know afterward', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say Peter question.',
        lines: [
          { form: 'tu mihi lavas pedes?', sound: 'too MEE-hee LAH-vahs PEH-dehs?', gloss: 'do you wash my feet?' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does tu mihi lavas pedes mean?', answer: 'Do you wash my feet? mihi is for me, the to-form.' },
      { prompt: 'What does scies autem postea mean?', answer: 'But you will know afterward. scies is future.' },
      { prompt: 'How do you say nescis and discipulorum?', answer: 'NEH-shees. sc before i is sh. dee-shee-poo-LOH-room. sc before i is sh.' },
    ],
  }
}

function unlessIWashYou(): CourseLesson {
  return {
    slug: 'unless-i-wash-you',
    title: 'Unless I wash you',
    aim: 'Hear si non lavero te as if I do not wash you.',
    practices: ['si non lavero te, non habebis partem mecum, if I do not wash you, you have no part with me', 'Qui lotus est, he who has been washed'],
    passage: { reference: 'John 13:8–11', href: john13 },
    status: 'ready',
    notes: [
      {
        title: 'If I do not wash you',
        body: 'lavero is future perfect: if I have not washed you. habebis is future: you will have no part with me. The washing has to be complete before the share is his. lotus est is he has been washed. He knew who would betray him, and so he said they were not all clean.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Peter says, You will never wash my feet. Jesus answers.',
        lines: [
          { form: 'Non lavabis mihi pedes in æternum', sound: 'non lah-VAH-bees MEE-hee PEH-dehs een eh-TER-noom', gloss: 'You will never wash my feet', note: 'æ is eh.' },
          { form: 'Si non lavero te, non habebis partem mecum', sound: 'see non LAH-veh-roh teh, non hah-BEH-bees PAHR-tem MEH-koom', gloss: 'If I do not wash you, you have no part with me' },
        ],
      },
      {
        title: 'The words',
        body: 'Then Peter offers feet, hands, and head. He who has been washed needs only to wash his feet, and is wholly clean.',
        lines: [
          { form: 'non tantum pedes meos, sed et manus, et caput', sound: 'non TAHN-toom PEH-dehs MEH-ohs, sed et MAH-noos, et KAH-poot', gloss: 'not only my feet, but also my hands and my head' },
          { form: 'Qui lotus est, non indiget nisi ut pedes lavet, sed est mundus totus', sound: 'kwee LOH-toos est, non EEN-dee-jet NEE-see oot PEH-dehs LAH-vet, sed est MOON-doos TOH-toos', gloss: 'He who has been washed needs only to wash his feet, but is wholly clean' },
        ],
      },
      {
        title: 'If I do not wash you',
        body: 'lavero looks at the washing as finished. habebis is the share that follows. They are clean, but not all of them.',
        lines: [
          { form: 'Et vos mundi estis, sed non omnes', sound: 'et vohs MOON-dee EHS-tees, sed non OM-nehs', gloss: 'And you are clean, but not all' },
          { form: 'Sciebat enim quisnam esset qui traderet eum', sound: 'shee-EH-baht EH-neem KWEES-nahm EHS-set kwee TRAH-deh-ret EH-oom', gloss: 'For he knew who it was who would betray him', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the condition.',
        lines: [
          { form: 'Si non lavero te, non habebis partem mecum', sound: 'see non LAH-veh-roh teh, non hah-BEH-bees PAHR-tem MEH-koom', gloss: 'If I do not wash you, you have no part with me' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Si non lavero te, non habebis partem mecum mean?', answer: 'If I do not wash you, you have no part with me. lavero is future perfect. habebis is future.' },
      { prompt: 'What does Qui lotus est mean?', answer: 'He who has been washed.' },
      { prompt: 'How do you say æternum and Sciebat?', answer: 'eh-TER-noom. æ is eh. shee-EH-baht. sc before i is sh.' },
    ],
  }
}

function asIHaveDone(): CourseLesson {
  return {
    slug: 'as-i-have-done',
    title: 'As I have done',
    aim: 'Hear quemadmodum ego feci, ita et vos faciatis as as I have done, so you also should do.',
    practices: ['quemadmodum ego feci vobis, as I have done to you', 'ita et vos faciatis, so you also should do'],
    passage: { reference: 'John 13:12–15', href: john13 },
    status: 'ready',
    notes: [
      {
        title: 'As I have done',
        body: 'quemadmodum sets the pattern. ita answers it. As he has done for them, so they also should do. He has given them an example. If he, Lord and Teacher, has washed their feet, they ought to wash one another feet.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'After he had washed their feet and taken his garments, and reclined again, he asks whether they know what he has done.',
        lines: [
          { form: 'Postquam ergo lavit pedes eorum, et accepit vestimenta sua', sound: 'POST-kwahm ER-goh LAH-veet PEH-dehs eh-OH-room, et aht-CHEH-peet vehs-tee-MEN-tah SOO-ah', gloss: 'So after he had washed their feet, and taken his garments', note: 'cc before e is t-ch.' },
          { form: 'Scitis quid fecerim vobis?', sound: 'SHEE-tees kweed FEH-cheh-reem VOH-bees?', gloss: 'Do you know what I have done to you?', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'They call him Teacher and Lord, and they say well, for so he is.',
        lines: [
          { form: 'Vos vocatis me Magister et Domine, et bene dicitis: sum etenim', sound: 'vohs voh-KAH-tees meh mah-JEES-ter et DOH-mee-neh, et BEH-neh DEE-chee-tees: soom EH-teh-neem', gloss: 'You call me Teacher and Lord, and you say well, for so I am', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'As I have done',
        body: 'quemadmodum is as. ita is so. faciatis is the subjunctive of what they should do.',
        lines: [
          { form: 'Si ergo ego lavi pedes vestros, Dominus et Magister', sound: 'see ER-goh EH-goh LAH-vee PEH-dehs VEHS-trohs, DOH-mee-noos et mah-JEES-ter', gloss: 'If I therefore have washed your feet, Lord and Teacher', href: '/lexicon/L0019' },
          { form: 'Exemplum enim dedi vobis, ut quemadmodum ego feci vobis, ita et vos faciatis', sound: 'ek-SEM-ploom EH-neem DEH-dee VOH-bees, oot kweh-MAHD-moh-doom EH-goh FEH-chee VOH-bees, EE-tah et vohs fah-chee-AH-tees', gloss: 'For I have given you an example, that as I have done to you, so you also should do' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the pattern.',
        lines: [
          { form: 'quemadmodum ego feci vobis, ita et vos faciatis', sound: 'kweh-MAHD-moh-doom EH-goh FEH-chee VOH-bees, EE-tah et vohs fah-chee-AH-tees', gloss: 'as I have done to you, so you also should do' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quemadmodum ego feci vobis, ita et vos faciatis mean?', answer: 'As I have done to you, so you also should do.' },
      { prompt: 'What does Exemplum enim dedi vobis mean?', answer: 'For I have given you an example.' },
      { prompt: 'How do you say Scitis and accepit?', answer: 'SHEE-tees. sc before i is sh. aht-CHEH-peet. cc before e is t-ch.' },
    ],
  }
}

function aServantIsNotGreater(): CourseLesson {
  return {
    slug: 'a-servant-is-not-greater',
    title: 'A servant is not greater',
    aim: 'Hear beati eritis si feceritis as you will be blessed if you do them.',
    practices: ['non est servus major domino suo, a servant is not greater than his lord', 'beati eritis si feceritis ea, you will be blessed if you do them'],
    passage: { reference: 'John 13:16–17', href: john13 },
    status: 'ready',
    notes: [
      {
        title: 'If you do them',
        body: 'feceritis is future perfect: if you have done them. eritis is future: you will be blessed. The doing is complete, and the blessedness follows. A servant is not greater than his lord, nor an apostle greater than the one who sent him.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Amen, amen, I say to you. A servant is not greater than his lord.',
        lines: [
          { form: 'Amen, amen dico vobis: non est servus major domino suo', sound: 'AH-men, AH-men DEE-koh VOH-bees: non est SER-voos MAH-yor DOH-mee-noh SOO-oh', gloss: 'Amen, amen, I say to you: a servant is not greater than his lord' },
          { form: 'neque apostolus major est eo qui misit illum', sound: 'NEH-kweh ah-POHS-toh-loos MAH-yor est EH-oh kwee MEE-seet EEL-loom', gloss: 'nor is an apostle greater than he who sent him' },
        ],
      },
      {
        title: 'The words',
        body: 'major is greater. domino suo is than his lord, the from-form of comparison.',
        lines: [
          { form: 'servus major domino suo', sound: 'SER-voos MAH-yor DOH-mee-noh SOO-oh', gloss: 'a servant greater than his lord' },
        ],
      },
      {
        title: 'If you do them',
        body: 'The future perfect feceritis stands in the si clause. eritis is the blessing.',
        lines: [
          { form: 'Si hæc scitis, beati eritis si feceritis ea', sound: 'see hek SHEE-tees, beh-AH-tee eh-REE-tees see feh-cheh-REE-tees EH-ah', gloss: 'If you know these things, you will be blessed if you do them', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the blessing.',
        lines: [
          { form: 'beati eritis si feceritis ea', sound: 'beh-AH-tee eh-REE-tees see feh-cheh-REE-tees EH-ah', gloss: 'you will be blessed if you do them' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does beati eritis si feceritis ea mean?', answer: 'You will be blessed if you do them. feceritis is future perfect. eritis is future.' },
      { prompt: 'What does non est servus major domino suo mean?', answer: 'A servant is not greater than his lord.' },
      { prompt: 'How do you say scitis?', answer: 'SHEE-tees. sc before i is sh.' },
    ],
  }
}

function theHeelAgainstMe(): CourseLesson {
  return {
    slug: 'the-heel-against-me',
    title: 'The heel against me',
    aim: 'Hear ut adimpleatur Scriptura as that the Scripture may be fulfilled.',
    practices: ['Qui manducat mecum panem, he who eats bread with me', 'levabit contra me calcaneum suum, will lift his heel against me'],
    passage: { reference: 'John 13:18–20', href: john13 },
    status: 'ready',
    notes: [
      {
        title: 'That the Scripture may be fulfilled',
        body: 'ut adimpleatur is purpose, that the Scripture may be fulfilled. The line of the Scripture is, He who eats bread with me will lift his heel against me. He tells them before it happens, so that when it has happened they may believe that he is.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'He does not speak of all of them. He knows whom he has chosen.',
        lines: [
          { form: 'Non de omnibus vobis dico', sound: 'non deh OM-nee-boos VOH-bees DEE-koh', gloss: 'I do not speak of all of you' },
          { form: 'ego scio quos elegerim', sound: 'EH-goh SHEE-oh kwohs eh-LEH-jeh-reem', gloss: 'I know whom I have chosen', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'From now on he tells them before it happens. He who receives anyone he sends receives him, and receives the one who sent him.',
        lines: [
          { form: 'Amodo dico vobis, priusquam fiat', sound: 'AH-moh-doh DEE-koh VOH-bees, pree-OOS-kwahm FEE-aht', gloss: 'From now on I tell you, before it happens' },
          { form: 'ut cum factum fuerit, credatis quia ego sum', sound: 'oot koom FAHK-toom FOO-eh-reet, kreh-DAH-tees KWEE-ah EH-goh soom', gloss: 'that when it has happened, you may believe that I am' },
          { form: 'qui accipit si quem misero, me accipit', sound: 'kwee AHT-chee-peet see kwem MEE-seh-roh, meh AHT-chee-peet', gloss: 'he who receives anyone I send receives me', note: 'cc before i is t-ch.' },
        ],
      },
      {
        title: 'That the Scripture may be fulfilled',
        body: 'The purpose clause carries the old line. The one who eats with him will lift his heel against him.',
        lines: [
          { form: 'sed ut adimpleatur Scriptura', sound: 'sed oot ah-deem-pleh-AH-toor skreep-TOO-rah', gloss: 'but that the Scripture may be fulfilled' },
          { form: 'Qui manducat mecum panem, levabit contra me calcaneum suum', sound: 'kwee MAHN-doo-kaht MEH-koom PAH-nem, leh-VAH-beet KON-trah meh kahl-KAH-neh-oom SOO-oom', gloss: 'He who eats bread with me will lift his heel against me' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the Scripture line.',
        lines: [
          { form: 'Qui manducat mecum panem, levabit contra me calcaneum suum', sound: 'kwee MAHN-doo-kaht MEH-koom PAH-nem, leh-VAH-beet KON-trah meh kahl-KAH-neh-oom SOO-oom', gloss: 'He who eats bread with me will lift his heel against me' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut adimpleatur Scriptura mean?', answer: 'That the Scripture may be fulfilled.' },
      { prompt: 'What does Qui manducat mecum panem, levabit contra me calcaneum suum mean?', answer: 'He who eats bread with me will lift his heel against me.' },
      { prompt: 'How do you say scio and accipit?', answer: 'SHEE-oh. sc before i is sh. AHT-chee-peet. cc before i is t-ch.' },
    ],
  }
}

function theMorsel(): CourseLesson {
  return {
    slug: 'the-morsel',
    title: 'The morsel',
    aim: 'Hear cui ego intinctum panem porrexero as to whom I shall give the dipped bread.',
    practices: ['unus ex vobis tradet me, one of you will betray me', 'cui ego intinctum panem porrexero, to whom I shall give the dipped bread'],
    passage: { reference: 'John 13:21–26', href: john13 },
    status: 'ready',
    notes: [
      {
        title: 'To whom I shall give',
        body: 'porrexero is future perfect: the one to whom he will have given the dipped bread. tradet is the simple future: one of you will betray me. He was troubled in spirit, and testified. The disciple whom Jesus loved was reclining on his breast.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When he had said these things, he was troubled in spirit, and testified.',
        lines: [
          { form: 'Cum hæc dixisset Jesus, turbatus est spiritu', sound: 'koom hek deek-SEES-set YEH-soos, toor-BAH-toos est SPEE-ree-too', gloss: 'When Jesus had said these things, he was troubled in spirit', href: '/lexicon/L0015' },
          { form: 'Amen, amen dico vobis, quia unus ex vobis tradet me', sound: 'AH-men, AH-men DEE-koh VOH-bees, KWEE-ah OO-noos eks VOH-bees TRAH-det meh', gloss: 'Amen, amen, I say to you, that one of you will betray me' },
        ],
      },
      {
        title: 'The words',
        body: 'The disciples looked at one another, uncertain of whom he spoke. One was reclining on the breast of Jesus, whom Jesus loved.',
        lines: [
          { form: 'Aspiciebant ergo ad invicem discipuli, hæsitantes de quo diceret', sound: 'ahs-pee-chee-EH-bahnt ER-goh ahd EEN-vee-chem dee-SHEE-poo-lee, heh-see-TAHN-tehs deh kwoh DEE-cheh-ret', gloss: 'So the disciples looked at one another, uncertain of whom he spoke', note: 'sc before i is sh. æ is eh.' },
          { form: 'Erat ergo recumbens unus ex discipulis ejus in sinu Jesu, quem diligebat Jesus', sound: 'EH-raht ER-goh reh-KOOM-bens OO-noos eks dee-SHEE-poo-lees EH-yoos een SEE-noo YEH-soo, kwem dee-lee-JEH-baht YEH-soos', gloss: 'So one of his disciples was reclining on the breast of Jesus, whom Jesus loved', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'To whom I shall give',
        body: 'porrexero names the giving as the mark that will identify him. He dipped the bread and gave it to Judas.',
        lines: [
          { form: 'Ille est cui ego intinctum panem porrexero', sound: 'EEL-leh est KOO-ee EH-goh een-TEENK-toom PAH-nem por-REK-seh-roh', gloss: 'He it is to whom I shall give the dipped bread' },
          { form: 'Et cum intinxisset panem, dedit Judæ Simonis Iscariotæ', sound: 'et koom een-teenk-SEES-set PAH-nem, DEH-deet YOO-deh SEE-moh-nees ees-kah-REE-oh-teh', gloss: 'And when he had dipped the bread, he gave it to Judas son of Simon Iscariot', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Peter asks who it is.',
        lines: [
          { form: 'Domine, quis est?', sound: 'DOH-mee-neh, kwees est?', gloss: 'Lord, who is it?', href: '/lexicon/L0019' },
          { form: 'unus ex vobis tradet me', sound: 'OO-noos eks VOH-bees TRAH-det meh', gloss: 'one of you will betray me' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does cui ego intinctum panem porrexero mean?', answer: 'He to whom I shall give the dipped bread. porrexero is future perfect.' },
      { prompt: 'What does unus ex vobis tradet me mean?', answer: 'One of you will betray me. tradet is future.' },
      { prompt: 'How do you say discipuli and Judæ?', answer: 'dee-SHEE-poo-lee. sc before i is sh. YOO-deh. æ is eh.' },
    ],
  }
}

function itWasNight(): CourseLesson {
  return {
    slug: 'it-was-night',
    title: 'It was night',
    aim: 'Hear Quod facis, fac citius as What you do, do more quickly.',
    practices: ['Quod facis, fac citius, What you do, do more quickly', 'Erat autem nox, and it was night'],
    passage: { reference: 'John 13:27–30', href: john13 },
    status: 'ready',
    notes: [
      {
        title: 'More quickly',
        body: 'fac is the command. citius is the comparative, more quickly. What you are doing, do it more quickly. After the morsel Satan entered into him. No one at table knew why he said it. When he had taken the morsel, he went out at once. And it was night.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'After the morsel, Satan entered into him.',
        lines: [
          { form: 'Et post buccellam, introivit in eum Satanas', sound: 'et post boot-CHEL-lahm, een-troh-EE-veet een EH-oom SAH-tah-nahs', gloss: 'And after the morsel, Satan entered into him' },
          { form: 'Quod facis, fac citius', sound: 'kwod FAH-chees, fahk CHEE-tsee-oos', gloss: 'What you do, do more quickly' },
        ],
      },
      {
        title: 'The words',
        body: 'No one of those at table knew for what he said this to him. Some thought, because Judas had the bag, that Jesus had told him to buy what they needed for the feast, or to give something to the poor.',
        lines: [
          { form: 'Hoc autem nemo scivit discumbentium ad quid dixerit ei', sound: 'hok OW-tem NEH-moh SHEE-veet dees-koom-BEN-tsee-oom ahd kweed DEEK-seh-reet EH-ee', gloss: 'But no one of those reclining knew for what he said this to him', note: 'sc before i is sh.' },
          { form: 'quia loculos habebat Judas', sound: 'KWEE-ah LOH-koo-lohs hah-BEH-baht YOO-dahs', gloss: 'because Judas had the bag' },
        ],
      },
      {
        title: 'More quickly',
        body: 'citius compares with the pace he was already on. fac is the command to take that pace further.',
        lines: [
          { form: 'fac citius', sound: 'fahk CHEE-tsee-oos', gloss: 'do it more quickly' },
          { form: 'Cum ergo accepisset ille buccellam, exivit continuo', sound: 'koom ER-goh aht-cheh-PEES-set EEL-leh boot-CHEL-lahm, ek-SEE-veet kon-TEE-noo-oh', gloss: 'So when he had taken the morsel, he went out at once', note: 'cc before e is t-ch.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'And it was night.',
        lines: [
          { form: 'Erat autem nox', sound: 'EH-raht OW-tem noks', gloss: 'And it was night' },
          { form: 'Quod facis, fac citius', sound: 'kwod FAH-chees, fahk CHEE-tsee-oos', gloss: 'What you do, do more quickly' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Quod facis, fac citius mean?', answer: 'What you do, do more quickly. citius is the comparative.' },
      { prompt: 'What does Erat autem nox mean?', answer: 'And it was night.' },
      { prompt: 'How do you say scivit and accepisset?', answer: 'SHEE-veet. sc before i is sh. aht-cheh-PEES-set. cc before e is t-ch.' },
    ],
  }
}

function aNewCommandment(): CourseLesson {
  return {
    slug: 'a-new-commandment',
    title: 'A new commandment',
    aim: 'Hear ut diligatis invicem as that you love one another.',
    practices: ['Mandatum novum do vobis, A new commandment I give you', 'si dilectionem habueritis ad invicem, if you have love for one another'],
    passage: { reference: 'John 13:31–35', href: john13 },
    status: 'ready',
    notes: [
      {
        title: 'That you love one another',
        body: 'ut diligatis names the content of the new commandment: that you love one another. sicut dilexi vos sets the measure, as I have loved you. dilectionem is love. By this all will know that they are his disciples, if they have love for one another.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When he had gone out, Jesus said, Now is the Son of Man glorified, and God is glorified in him.',
        lines: [
          { form: 'Cum ergo exisset, dixit Jesus', sound: 'koom ER-goh ek-SEES-set, DEEK-seet YEH-soos', gloss: 'So when he had gone out, Jesus said' },
          { form: 'Nunc clarificatus est Filius hominis, et Deus clarificatus est in eo', sound: 'noonk klah-ree-fee-KAH-toos est FEE-lee-oos HOH-mee-nees, et DEH-oos klah-ree-fee-KAH-toos est een EH-oh', gloss: 'Now is the Son of Man glorified, and God is glorified in him', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'The words',
        body: 'Little children, yet a little while he is with them. Where he is going, they cannot come.',
        lines: [
          { form: 'Filioli, adhuc modicum vobiscum sum', sound: 'fee-LEE-oh-lee, AHD-hook MOH-dee-koom voh-BEES-koom soom', gloss: 'Little children, yet a little while I am with you' },
          { form: 'quo ego vado, vos non potestis venire', sound: 'kwoh EH-goh VAH-doh, vohs non poh-TEHS-tees veh-NEE-reh', gloss: 'where I am going, you cannot come' },
        ],
      },
      {
        title: 'That you love one another',
        body: 'The new commandment is the loving. The measure is his own love. The sign is the love they have for one another.',
        lines: [
          { form: 'Mandatum novum do vobis: ut diligatis invicem', sound: 'mahn-DAH-toom NOH-voom doh VOH-bees: oot dee-lee-GAH-tees EEN-vee-chem', gloss: 'A new commandment I give you: that you love one another' },
          { form: 'sicut dilexi vos, ut et vos diligatis invicem', sound: 'SEE-koot dee-LEK-see vohs, oot et vohs dee-lee-GAH-tees EEN-vee-chem', gloss: 'as I have loved you, that you also love one another' },
          { form: 'si dilectionem habueritis ad invicem', sound: 'see dee-lek-tsee-OH-nem hah-boo-eh-REE-tees ahd EEN-vee-chem', gloss: 'if you have love for one another', href: '/lexicon/L0030' },
        ],
      },
      {
        title: 'Say it again',
        body: 'By this all will know.',
        lines: [
          { form: 'In hoc cognoscent omnes quia discipuli mei estis', sound: 'een hok koh-NYOH-shent OM-nehs KWEE-ah dee-SHEE-poo-lee MEH-ee EHS-tees', gloss: 'By this all will know that you are my disciples', note: 'gn is ny. sc before i is sh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut diligatis invicem mean?', answer: 'That you love one another. ut with the subjunctive gives the commandment.' },
      { prompt: 'What does si dilectionem habueritis ad invicem mean?', answer: 'If you have love for one another.' },
      { prompt: 'How do you say cognoscent and discipuli?', answer: 'koh-NYOH-shent. The o is long. gn is ny, and sc before e is sh. dee-SHEE-poo-lee. sc before i is sh.' },
    ],
  }
}

function theCockWillNotCrow(): CourseLesson {
  return {
    slug: 'the-cock-will-not-crow',
    title: 'The cock will not crow',
    aim: 'Hear donec ter me neges as until you deny me three times.',
    practices: ['animam meam pro te ponam, I will lay down my life for you', 'non cantabit gallus, donec ter me neges, the cock will not crow until you deny me three times'],
    passage: { reference: 'John 13:36–38', href: john13 },
    status: 'ready',
    notes: [
      {
        title: 'Until you deny me',
        body: 'donec with the subjunctive neges looks forward to the denial. The cock will not crow until he has denied him three times. pro te is for you. Peter will lay down his life for him. Jesus asks whether he will, and then tells him the night.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Simon Peter says, Lord, where are you going? Where Jesus is going, Peter cannot follow now. He will follow afterward.',
        lines: [
          { form: 'Domine, quo vadis?', sound: 'DOH-mee-neh, kwoh VAH-dees?', gloss: 'Lord, where are you going?', href: '/lexicon/L0019' },
          { form: 'Quo ego vado non potes me modo sequi: sequeris autem postea', sound: 'kwoh EH-goh VAH-doh non POH-tehs meh MOH-doh SEH-kwee: SEH-kweh-rees OW-tem POHS-teh-ah', gloss: 'Where I am going you cannot follow me now, but you will follow afterward' },
        ],
      },
      {
        title: 'The words',
        body: 'Peter asks why he cannot follow now. He will lay down his life for him.',
        lines: [
          { form: 'Quare non possum te sequi modo?', sound: 'KWAH-reh non POHS-soom teh SEH-kwee MOH-doh?', gloss: 'Why can I not follow you now?' },
          { form: 'animam meam pro te ponam', sound: 'AH-nee-mahm MEH-ahm proh teh POH-nahm', gloss: 'I will lay down my life for you', href: '/lexicon/L0016' },
        ],
      },
      {
        title: 'Until you deny me',
        body: 'donec neges names the time the cock is waiting for. ter is three times. cantabit is future.',
        lines: [
          { form: 'Animam tuam pro me pones?', sound: 'AH-nee-mahm TOO-ahm proh meh POH-nehs?', gloss: 'Will you lay down your life for me?', href: '/lexicon/L0016' },
          { form: 'non cantabit gallus, donec ter me neges', sound: 'non kahn-TAH-beet GAHL-loos, DOH-nek ter meh NEH-jehs', gloss: 'the cock will not crow, until you deny me three times' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the night word.',
        lines: [
          { form: 'amen, amen dico tibi: non cantabit gallus, donec ter me neges', sound: 'AH-men, AH-men DEE-koh TEE-bee: non kahn-TAH-beet GAHL-loos, DOH-nek ter meh NEH-jehs', gloss: 'amen, amen, I say to you: the cock will not crow, until you deny me three times' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does donec ter me neges mean?', answer: 'Until you deny me three times. donec with the subjunctive looks forward to that denial.' },
      { prompt: 'What does animam meam pro te ponam mean?', answer: 'I will lay down my life for you.' },
      { prompt: 'How do you say neges and cantabit?', answer: 'NEH-jehs. g before e is j. kahn-TAH-beet.' },
    ],
  }
}

function iWillComeAgain(): CourseLesson {
  return {
    slug: 'i-will-come-again',
    title: 'I will come again',
    aim: 'Hear si abiero et præparavero as if I go and prepare.',
    practices: ['si abiero, et præparavero vobis locum, if I go and prepare a place for you', 'iterum venio, et accipiam vos ad meipsum, I am coming again, and I will take you to myself'],
    passage: { reference: 'John 14:1–3', href: john14 },
    status: 'ready',
    notes: [
      {
        title: 'If I go and prepare',
        body: 'abiero and præparavero are future perfect. The going and the preparing are seen as complete. venio is present in form, and here it promises the return. accipiam is future: I will take you. In the house of his Father there are many rooms.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Let not your heart be troubled. You believe in God, believe also in me.',
        lines: [
          { form: 'Non turbetur cor vestrum', sound: 'non toor-BEH-toor kor VEHS-troom', gloss: 'Let not your heart be troubled' },
          { form: 'Creditis in Deum, et in me credite', sound: 'KREH-dee-tees een DEH-oom, et een meh KREH-dee-teh', gloss: 'You believe in God, believe also in me', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'The words',
        body: 'In his Father house are many rooms. He goes to prepare a place for them.',
        lines: [
          { form: 'In domo Patris mei mansiones multæ sunt', sound: 'een DOH-moh PAH-trees MEH-ee mahn-SEE-oh-nehs MOOL-teh soont', gloss: 'In my Father house are many rooms', note: 'æ is eh.', href: '/lexicon/L0031' },
          { form: 'quia vado parare vobis locum', sound: 'KWEE-ah VAH-doh pah-RAH-reh VOH-bees LOH-koom', gloss: 'for I go to prepare a place for you' },
        ],
      },
      {
        title: 'If I go and prepare',
        body: 'The future perfect puts the preparing first. Then he comes and takes them to himself, so that where he is, they also may be.',
        lines: [
          { form: 'Et si abiero, et præparavero vobis locum, iterum venio', sound: 'et see ah-BEE-eh-roh, et preh-pah-RAH-veh-roh VOH-bees LOH-koom, EE-teh-room VEH-nee-oh', gloss: 'And if I go and prepare a place for you, I am coming again', note: 'æ is eh.' },
          { form: 'et accipiam vos ad meipsum: ut ubi sum ego, et vos sitis', sound: 'et aht-CHEE-pee-ahm vohs ahd meh-EEP-soom: oot OO-bee soom EH-goh, et vohs SEE-tees', gloss: 'and I will take you to myself, that where I am, you also may be', note: 'cc before i is t-ch.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the promise.',
        lines: [
          { form: 'si abiero, et præparavero vobis locum, iterum venio', sound: 'see ah-BEE-eh-roh, et preh-pah-RAH-veh-roh VOH-bees LOH-koom, EE-teh-room VEH-nee-oh', gloss: 'if I go and prepare a place for you, I am coming again' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does si abiero, et præparavero vobis locum mean?', answer: 'If I go and prepare a place for you. Both verbs are future perfect.' },
      { prompt: 'What does Non turbetur cor vestrum mean?', answer: 'Let not your heart be troubled.' },
      { prompt: 'How do you say præparavero and accipiam?', answer: 'preh-pah-RAH-veh-roh. æ is eh. aht-CHEE-pee-ahm. cc before i is t-ch.' },
    ],
  }
}

function iAmTheWay(): CourseLesson {
  return {
    slug: 'i-am-the-way',
    title: 'I am the way',
    aim: 'Hear Ego sum via, et veritas, et vita as I am the way, and the truth, and the life.',
    practices: ['Ego sum via, et veritas, et vita, I am the way, and the truth, and the life', 'nemo venit ad Patrem, nisi per me, no one comes to the Father except through me'],
    passage: { reference: 'John 14:4–6', href: john14 },
    status: 'ready',
    notes: [
      {
        title: 'Except through me',
        body: 'nisi per me is except through me. per takes the object form. No one comes to the Father except through him. He is the way, and the truth, and the life. Thomas says they do not know where he is going, and so they cannot know the way.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Where he is going, they know, and the way they know. Thomas says they do not know.',
        lines: [
          { form: 'Et quo ego vado scitis, et viam scitis', sound: 'et kwoh EH-goh VAH-doh SHEE-tees, et VEE-ahm SHEE-tees', gloss: 'And where I am going you know, and the way you know', note: 'sc before i is sh.' },
          { form: 'Domine, nescimus quo vadis', sound: 'DOH-mee-neh, neh-SHEE-moos kwoh VAH-dees', gloss: 'Lord, we do not know where you are going', note: 'sc before i is sh.', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'The words',
        body: 'How can they know the way? The answer is the way itself.',
        lines: [
          { form: 'et quomodo possumus viam scire?', sound: 'et KWOH-moh-doh POHS-soo-moos VEE-ahm SHEE-reh?', gloss: 'and how can we know the way?', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'Except through me',
        body: 'via, veritas, and vita are three names of the one who speaks. The way to the Father is through him.',
        lines: [
          { form: 'Ego sum via, et veritas, et vita', sound: 'EH-goh soom VEE-ah, et VEH-ree-tahs, et VEE-tah', gloss: 'I am the way, and the truth, and the life', href: '/lexicon/L0018' },
          { form: 'Nemo venit ad Patrem, nisi per me', sound: 'NEH-moh VEH-neet ahd PAH-trem, NEE-see per meh', gloss: 'No one comes to the Father except through me', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the three names.',
        lines: [
          { form: 'Ego sum via, et veritas, et vita', sound: 'EH-goh soom VEE-ah, et VEH-ree-tahs, et VEE-tah', gloss: 'I am the way, and the truth, and the life' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Nemo venit ad Patrem, nisi per me mean?', answer: 'No one comes to the Father except through me.' },
      { prompt: 'What does Ego sum via, et veritas, et vita mean?', answer: 'I am the way, and the truth, and the life.' },
      { prompt: 'How do you say scitis and veritas?', answer: 'SHEE-tees. sc before i is sh. VEH-ree-tahs.' },
    ],
  }
}

function whoSeesMe(): CourseLesson {
  return {
    slug: 'who-sees-me',
    title: 'Who sees me',
    aim: 'Hear qui videt me, videt et Patrem as who sees me sees the Father also.',
    practices: ['qui videt me, videt et Patrem, who sees me sees the Father also', 'ostende nobis Patrem, show us the Father'],
    passage: { reference: 'John 14:7–9', href: john14 },
    status: 'ready',
    notes: [
      {
        title: 'The Father also',
        body: 'et here is also. qui videt me, videt et Patrem is who sees me sees the Father also. Philip asks him to show them the Father. He has been with them so long, and Philip has not known him.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'If they had known him, they would have known his Father also. From now on they know him, and have seen him.',
        lines: [
          { form: 'Si cognovissetis me, et Patrem meum utique cognovissetis', sound: 'see koh-nyoh-VEES-seh-tees meh, et PAH-trem MEH-oom OO-tee-kweh koh-nyoh-VEES-seh-tees', gloss: 'If you had known me, you would have known my Father also', note: 'gn is ny.', href: '/lexicon/L0031' },
          { form: 'et amodo cognoscetis eum, et vidistis eum', sound: 'et AH-moh-doh koh-NYOH-sheh-tees EH-oom, et vee-DEES-tees EH-oom', gloss: 'and from now on you know him, and have seen him', note: 'gn is ny.' },
        ],
      },
      {
        title: 'The words',
        body: 'Philip says the sight of the Father would be enough.',
        lines: [
          { form: 'Domine, ostende nobis Patrem, et sufficit nobis', sound: 'DOH-mee-neh, ohs-TEN-deh NOH-bees PAH-trem, et SOOF-fee-cheet NOH-bees', gloss: 'Lord, show us the Father, and it is enough for us', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'The Father also',
        body: 'et adds the Father to the seeing. The one who sees him sees the Father also.',
        lines: [
          { form: 'Philippe, qui videt me, videt et Patrem', sound: 'fee-LEEP-peh, kwee VEE-det meh, VEE-det et PAH-trem', gloss: 'Philip, who sees me sees the Father also', href: '/lexicon/L0031' },
          { form: 'Tanto tempore vobiscum sum, et non cognovistis me?', sound: 'TAHN-toh TEM-poh-reh voh-BEES-koom soom, et non koh-nyoh-VEES-tees meh?', gloss: 'Have I been with you so long, and you have not known me?', note: 'gn is ny.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the line to Philip.',
        lines: [
          { form: 'qui videt me, videt et Patrem', sound: 'kwee VEE-det meh, VEE-det et PAH-trem', gloss: 'who sees me sees the Father also' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does qui videt me, videt et Patrem mean?', answer: 'Who sees me sees the Father also. et here is also.' },
      { prompt: 'What does ostende nobis Patrem mean?', answer: 'Show us the Father.' },
      { prompt: 'How do you say cognovissetis?', answer: 'koh-nyoh-VEES-seh-tees. gn is ny.' },
    ],
  }
}

function greaterWorks(): CourseLesson {
  return {
    slug: 'greater-works',
    title: 'Greater works',
    aim: 'Hear et majora horum faciet as and he will do greater things than these.',
    practices: ['quia ego in Patre, et Pater in me est, that I am in the Father and the Father is in me', 'et majora horum faciet, and he will do greater things than these'],
    passage: { reference: 'John 14:10–12', href: john14 },
    status: 'ready',
    notes: [
      {
        title: 'Greater than these',
        body: 'faciet is future. He who believes in him will do the works he does, and greater things than these, because he goes to the Father. The words he speaks he does not speak from himself. The Father abiding in him does the works.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Do you not believe that I am in the Father and the Father is in me? The words he speaks he does not speak from himself.',
        lines: [
          { form: 'Non creditis quia ego in Patre, et Pater in me est?', sound: 'non KREH-dee-tees KWEE-ah EH-goh een PAH-treh, et PAH-ter een meh est?', gloss: 'Do you not believe that I am in the Father and the Father is in me?', href: '/lexicon/L0031' },
          { form: 'Verba quæ ego loquor vobis, a meipso non loquor', sound: 'VER-bah kweh EH-goh LOH-kwor VOH-bees, ah meh-EEP-soh non LOH-kwor', gloss: 'The words which I speak to you I do not speak from myself', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'The Father abiding in him does the works. Otherwise, believe because of the works themselves.',
        lines: [
          { form: 'Pater autem in me manens, ipse fecit opera', sound: 'PAH-ter OW-tem een meh MAH-nens, EEP-seh FEH-cheet OH-peh-rah', gloss: 'But the Father abiding in me, he does the works', href: '/lexicon/L0031' },
          { form: 'alioquin propter opera ipsa credite', sound: 'ah-LEE-oh-kween PROP-ter OH-peh-rah EEP-sah KREH-dee-teh', gloss: 'otherwise believe because of the works themselves' },
        ],
      },
      {
        title: 'Greater than these',
        body: 'faciet is what the believer will do. majora horum is greater things than these. The reason is that he goes to the Father.',
        lines: [
          { form: 'qui credit in me, opera quæ ego facio, et ipse faciet', sound: 'kwee KREH-deet een meh, OH-peh-rah kweh EH-goh FAH-chee-oh, et EEP-seh FAH-chee-et', gloss: 'he who believes in me, the works which I do, he also will do', note: 'æ is eh.' },
          { form: 'et majora horum faciet: quia ego ad Patrem vado', sound: 'et MAH-yoh-rah HOH-room FAH-chee-et: KWEE-ah EH-goh ahd PAH-trem VAH-doh', gloss: 'and he will do greater things than these, because I go to the Father', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the promise.',
        lines: [
          { form: 'et majora horum faciet', sound: 'et MAH-yoh-rah HOH-room FAH-chee-et', gloss: 'and he will do greater things than these' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does et majora horum faciet mean?', answer: 'And he will do greater things than these. faciet is future.' },
      { prompt: 'What does ego in Patre, et Pater in me est mean?', answer: 'I am in the Father, and the Father is in me.' },
      { prompt: 'How do you say faciet and quæ?', answer: 'FAH-chee-et. The i is short. c before i is ch. kweh. æ is eh.' },
    ],
  }
}

function anotherParaclete(): CourseLesson {
  return {
    slug: 'another-paraclete',
    title: 'Another Paraclete',
    aim: 'Hear alium Paraclitum dabit vobis as he will give you another Paraclete.',
    practices: ['alium Paraclitum dabit vobis, he will give you another Paraclete', 'Spiritum veritatis, the Spirit of truth'],
    passage: { reference: 'John 14:13–17', href: john14 },
    status: 'ready',
    notes: [
      {
        title: 'Another',
        body: 'alium is another, of the same kind as the one who is already with them. The Father will give them another Paraclete, that he may abide with them forever, the Spirit of truth. The world cannot receive him, because it does not see him and does not know him.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Whatever they ask the Father in his name, he will do, that the Father may be glorified in the Son. If they love him, they will keep his commandments.',
        lines: [
          { form: 'Et quodcumque petieritis Patrem in nomine meo, hoc faciam', sound: 'et kwod-KOOM-kweh peh-tsee-EH-ree-tees PAH-trem een NOH-mee-neh MEH-oh, hok FAH-chee-ahm', gloss: 'And whatever you ask the Father in my name, I will do', href: '/lexicon/L0031' },
          { form: 'Si diligitis me, mandata mea servate', sound: 'see dee-LEE-jee-tees meh, mahn-DAH-tah MEH-ah SER-vah-teh', gloss: 'If you love me, keep my commandments' },
        ],
      },
      {
        title: 'The words',
        body: 'He will ask the Father. The Spirit of truth the world cannot receive.',
        lines: [
          { form: 'Spiritum veritatis, quem mundus non potest accipere', sound: 'SPEE-ree-toom veh-ree-TAH-tees, kwem MOON-doos non POH-test aht-CHEE-peh-reh', gloss: 'the Spirit of truth, whom the world cannot receive', note: 'cc before e is t-ch.', href: '/lexicon/L0015' },
          { form: 'quia non videt eum, nec scit eum', sound: 'KWEE-ah non VEE-det EH-oom, nek sheet EH-oom', gloss: 'because it does not see him, nor know him', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'Another',
        body: 'alium Paraclitum is another helper. He will abide with them forever. They will know him, because he will abide with them and be in them.',
        lines: [
          { form: 'et ego rogabo Patrem, et alium Paraclitum dabit vobis', sound: 'et EH-goh roh-GAH-boh PAH-trem, et AH-lee-oom pah-RAH-klee-toom DAH-beet VOH-bees', gloss: 'and I will ask the Father, and he will give you another Paraclete', href: '/lexicon/L0031' },
          { form: 'ut maneat vobiscum in æternum', sound: 'oot MAH-neh-aht voh-BEES-koom een eh-TER-noom', gloss: 'that he may abide with you forever', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the gift.',
        lines: [
          { form: 'alium Paraclitum dabit vobis', sound: 'AH-lee-oom pah-RAH-klee-toom DAH-beet VOH-bees', gloss: 'he will give you another Paraclete' },
          { form: 'vos autem cognoscetis eum', sound: 'vohs OW-tem koh-NYOH-sheh-tees EH-oom', gloss: 'but you will know him', note: 'gn is ny.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does alium Paraclitum dabit vobis mean?', answer: 'He will give you another Paraclete.' },
      { prompt: 'What does Spiritum veritatis mean?', answer: 'The Spirit of truth.' },
      { prompt: 'How do you say accipere and æternum?', answer: 'aht-CHEE-peh-reh. cc before e is t-ch. eh-TER-noom. æ is eh.' },
    ],
  }
}

function iWillNotLeaveYou(): CourseLesson {
  return {
    slug: 'i-will-not-leave-you',
    title: 'I will not leave you',
    aim: 'Hear Non relinquam vos orphanos as I will not leave you orphans.',
    practices: ['Non relinquam vos orphanos, I will not leave you orphans', 'quia ego vivo, et vos vivetis, because I live, you also will live'],
    passage: { reference: 'John 14:18–21', href: john14 },
    status: 'ready',
    notes: [
      {
        title: 'I will not leave',
        body: 'relinquam and veniam are future. He will not leave them orphans. He will come to them. Because he lives, they also will live. He who has his commandments and keeps them is the one who loves him. The Father will love him, and he will love him and manifest himself to him.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Yet a little while, and the world no longer sees him. They see him, because he lives.',
        lines: [
          { form: 'Adhuc modicum, et mundus me jam non videt', sound: 'AHD-hook MOH-dee-koom, et MOON-doos meh yahm non VEE-det', gloss: 'Yet a little while, and the world no longer sees me' },
          { form: 'Vos autem videtis me: quia ego vivo, et vos vivetis', sound: 'vohs OW-tem VEE-deh-tees meh: KWEE-ah EH-goh VEE-voh, et vohs VEE-veh-tees', gloss: 'But you see me, because I live, and you also will live' },
        ],
      },
      {
        title: 'The words',
        body: 'On that day they will know that he is in his Father, and they in him, and he in them.',
        lines: [
          { form: 'In illo die vos cognoscetis quia ego sum in Patre meo', sound: 'een EEL-loh DEE-eh vohs koh-NYOH-sheh-tees KWEE-ah EH-goh soom een PAH-treh MEH-oh', gloss: 'On that day you will know that I am in my Father', note: 'gn is ny.', href: '/lexicon/L0031' },
          { form: 'et vos in me, et ego in vobis', sound: 'et vohs een meh, et EH-goh een VOH-bees', gloss: 'and you in me, and I in you' },
        ],
      },
      {
        title: 'I will not leave',
        body: 'relinquam is the future of leaving, refused. veniam is the future of coming. The one who loves him will be loved by the Father.',
        lines: [
          { form: 'Non relinquam vos orphanos: veniam ad vos', sound: 'non reh-LEEN-kwahm vohs OR-fah-nohs: VEH-nee-ahm ahd vohs', gloss: 'I will not leave you orphans: I will come to you' },
          { form: 'Qui autem diligit me, diligetur a Patre meo', sound: 'kwee OW-tem DEE-lee-jeet meh, dee-lee-JEH-toor ah PAH-treh MEH-oh', gloss: 'But he who loves me will be loved by my Father', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Say it again',
        body: 'He will love him and manifest himself to him.',
        lines: [
          { form: 'et ego diligam eum, et manifestabo ei meipsum', sound: 'et EH-goh DEE-lee-gahm EH-oom, et mah-nee-fehs-TAH-boh EH-ee meh-EEP-soom', gloss: 'and I will love him, and manifest myself to him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Non relinquam vos orphanos mean?', answer: 'I will not leave you orphans. relinquam is future.' },
      { prompt: 'What does quia ego vivo, et vos vivetis mean?', answer: 'Because I live, you also will live.' },
      { prompt: 'How do you say cognoscetis and veniam?', answer: 'koh-NYOH-sheh-tees. gn is ny, and sc before e is sh. VEH-nee-ahm.' },
    ],
  }
}

function weWillCome(): CourseLesson {
  return {
    slug: 'we-will-come',
    title: 'We will come',
    aim: 'Hear ad eum veniemus as we will come to him.',
    practices: ['ad eum veniemus, we will come to him', 'sermonem meum servabit, he will keep my word'],
    passage: { reference: 'John 14:22–24', href: john14 },
    status: 'ready',
    notes: [
      {
        title: 'We will come',
        body: 'veniemus is future. The i of -iemus is stressed in veniet, and here the stress of the line falls so that the hearer keeps the future clear: we will come to him and make our abode with him. He who loves him will keep his word. The word they have heard is not his, but the Father who sent him.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Judas, not the Iscariot, asks why he will manifest himself to them and not to the world.',
        lines: [
          { form: 'Domine, quid factum est, quia manifestaturus es nobis teipsum, et non mundo?', sound: 'DOH-mee-neh, kweed FAHK-toom est, KWEE-ah mah-nee-fehs-TAH-too-roos ehs NOH-bees teh-EEP-soom, et non MOON-doh?', gloss: 'Lord, what has happened, that you will manifest yourself to us, and not to the world?', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'The words',
        body: 'He who does not love him does not keep his words. The word they have heard is the Father word.',
        lines: [
          { form: 'qui non diligit me, sermones meos non servat', sound: 'kwee non DEE-lee-jeet meh, SER-moh-nehs MEH-ohs non SER-vaht', gloss: 'he who does not love me does not keep my words', href: '/lexicon/L0039' },
          { form: 'Et sermonem, quem audistis, non est meus: sed ejus qui misit me, Patris', sound: 'et SER-moh-nem, kwem ow-DEES-tees, non est MEH-oos: sed EH-yoos kwee MEE-seet meh, PAH-trees', gloss: 'And the word which you have heard is not mine, but his who sent me, the Father', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'We will come',
        body: 'If anyone loves him, he will keep his word. The Father will love him. They will come to him.',
        lines: [
          { form: 'Si quis diligit me, sermonem meum servabit', sound: 'see kwees DEE-lee-jeet meh, SER-moh-nem MEH-oom ser-VAH-beet', gloss: 'If anyone loves me, he will keep my word', href: '/lexicon/L0039' },
          { form: 'et Pater meus diliget eum, et ad eum veniemus, et mansionem apud eum faciemus', sound: 'et PAH-ter MEH-oos DEE-lee-jet EH-oom, et ahd EH-oom veh-nee-EH-moos, et mahn-see-OH-nem AH-pood EH-oom fah-chee-EH-moos', gloss: 'and my Father will love him, and we will come to him, and make our abode with him', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the coming.',
        lines: [
          { form: 'ad eum veniemus, et mansionem apud eum faciemus', sound: 'ahd EH-oom veh-nee-EH-moos, et mahn-see-OH-nem AH-pood EH-oom fah-chee-EH-moos', gloss: 'we will come to him, and make our abode with him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ad eum veniemus mean?', answer: 'We will come to him. veniemus is future.' },
      { prompt: 'What does sermonem meum servabit mean?', answer: 'He will keep my word.' },
      { prompt: 'How do you say veniemus and faciemus?', answer: 'veh-nee-EH-moos. fah-chee-EH-moos. c before i is ch.' },
    ],
  }
}

function myPeace(): CourseLesson {
  return {
    slug: 'my-peace',
    title: 'My peace',
    aim: 'Hear Pacem relinquo vobis as Peace I leave you.',
    practices: ['Pacem relinquo vobis, Peace I leave you', 'pacem meam do vobis, my peace I give you'],
    passage: { reference: 'John 14:25–27', href: john14 },
    status: 'ready',
    notes: [
      {
        title: 'Peace',
        body: 'pacem is the object form of pax. He leaves them peace, and he gives them his peace. The Paraclete, the Holy Spirit, whom the Father will send in his name, will teach them all things. Let not their heart be troubled, nor let it be afraid.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'These things he has spoken to them while abiding with them. The Holy Spirit will teach them all things.',
        lines: [
          { form: 'Hæc locutus sum vobis apud vos manens', sound: 'hek loh-KOO-toos soom VOH-bees AH-pood vohs MAH-nens', gloss: 'These things I have spoken to you while abiding with you' },
          { form: 'Paraclitus autem Spiritus Sanctus, quem mittet Pater in nomine meo', sound: 'pah-RAH-klee-toos OW-tem SPEE-ree-toos SAHNK-toos, kwem MEET-tet PAH-ter een NOH-mee-neh MEH-oh', gloss: 'But the Paraclete, the Holy Spirit, whom the Father will send in my name', href: '/lexicon/L0015' },
        ],
      },
      {
        title: 'The words',
        body: 'He will teach them all things, and bring to their remembrance all things whatever he has said to them.',
        lines: [
          { form: 'ille vos docebit omnia', sound: 'EEL-leh vohs doh-CHEH-beet OM-nee-ah', gloss: 'he will teach you all things', note: 'c before e is ch.' },
          { form: 'et suggeret vobis omnia quæcumque dixero vobis', sound: 'et SOOG-jeh-ret VOH-bees OM-nee-ah kweh-KOOM-kweh DEEK-seh-roh VOH-bees', gloss: 'and will suggest to you all things whatever I have said to you', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Peace',
        body: 'pacem is what he leaves and what he gives. It is not the way the world gives.',
        lines: [
          { form: 'Pacem relinquo vobis, pacem meam do vobis', sound: 'PAH-chem reh-LEEN-kwoh VOH-bees, PAH-chem MEH-ahm doh VOH-bees', gloss: 'Peace I leave you, my peace I give you', href: '/lexicon/L0035' },
          { form: 'non quomodo mundus dat, ego do vobis', sound: 'non KWOH-moh-doh MOON-doos daht, EH-goh doh VOH-bees', gloss: 'not as the world gives do I give to you' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Let not your heart be troubled, nor let it fear.',
        lines: [
          { form: 'Non turbetur cor vestrum, neque formidet', sound: 'non toor-BEH-toor kor VEHS-troom, NEH-kweh FOR-mee-det', gloss: 'Let not your heart be troubled, nor let it fear' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Pacem relinquo vobis mean?', answer: 'Peace I leave you. pacem is the object form.' },
      { prompt: 'Who will teach them all things?', answer: 'The Paraclete, the Holy Spirit, whom the Father will send in his name.' },
      { prompt: 'How do you say Sanctus and docebit?', answer: 'SAHNK-toos. doh-CHEH-beet. c before e is ch.' },
    ],
  }
}

function theFatherIsGreater(): CourseLesson {
  return {
    slug: 'the-father-is-greater',
    title: 'The Father is greater',
    aim: 'Hear Si diligeretis me, gauderetis as If you loved me, you would rejoice.',
    practices: ['Si diligeretis me, gauderetis, If you loved me, you would rejoice', 'quia Pater major me est, because the Father is greater than I'],
    passage: { reference: 'John 14:28–31', href: john14 },
    status: 'ready',
    notes: [
      {
        title: 'If you loved me',
        body: 'diligeretis and gauderetis are imperfect subjunctive. The love is not the present fact, and the rejoicing is not the present fact. If you loved me, you would rejoice, because I go to the Father, because the Father is greater than I. Allen and Greenough put a present contrary-to-fact condition in the imperfect subjunctive.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'You heard that I said to you, I go, and I come to you.',
        lines: [
          { form: 'Audistis quia ego dixi vobis: Vado, et venio ad vos', sound: 'ow-DEES-tees KWEE-ah EH-goh DEEK-see VOH-bees: VAH-doh, et VEH-nee-oh ahd vohs', gloss: 'You heard that I said to you: I go, and I come to you' },
        ],
      },
      {
        title: 'The words',
        body: 'He has told them before it happens, so that when it has happened they may believe. The ruler of this world is coming, and in him he has nothing.',
        lines: [
          { form: 'ut cum factum fuerit, credatis', sound: 'oot koom FAHK-toom FOO-eh-reet, kreh-DAH-tees', gloss: 'that when it has happened, you may believe' },
          { form: 'venit enim princeps mundi hujus, et in me non habet quidquam', sound: 'VEH-neet EH-neem PREEN-cheps MOON-dee HOO-yoos, et een meh non HAH-bet KWEED-kwahm', gloss: 'for the ruler of this world is coming, and in me he has nothing' },
        ],
      },
      {
        title: 'If you loved me',
        body: 'The imperfect subjunctive sets a love they do not now have. The reason for joy is that he goes to the Father.',
        lines: [
          { form: 'Si diligeretis me, gauderetis utique, quia vado ad Patrem', sound: 'see dee-lee-JEH-reh-tees meh, gow-DEH-reh-tees OO-tee-kweh, KWEE-ah VAH-doh ahd PAH-trem', gloss: 'If you loved me, you would rejoice, because I go to the Father', href: '/lexicon/L0031' },
          { form: 'quia Pater major me est', sound: 'KWEE-ah PAH-ter MAH-yor meh est', gloss: 'because the Father is greater than I', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Rise, let us go from here.',
        lines: [
          { form: 'Sed ut cognoscat mundus quia diligo Patrem', sound: 'sed oot koh-NYOHS-kaht MOON-doos KWEE-ah DEE-lee-goh PAH-trem', gloss: 'But that the world may know that I love the Father', note: 'gn is ny.', href: '/lexicon/L0031' },
          { form: 'Surgite, eamus hinc', sound: 'SOOR-jee-teh, eh-AH-moos heenk', gloss: 'Rise, let us go from here' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Si diligeretis me, gauderetis mean?', answer: 'If you loved me, you would rejoice. Both verbs are imperfect subjunctive.' },
      { prompt: 'What does Pater major me est mean?', answer: 'The Father is greater than I.' },
      { prompt: 'How do you say diligeretis and gauderetis?', answer: 'dee-lee-JEH-reh-tees. g before e is j. gow-DEH-reh-tees.' },
    ],
  }
}

function theTrueVine(): CourseLesson {
  return {
    slug: 'the-true-vine',
    title: 'The true vine',
    aim: 'Hear Ego sum vitis vera as I am the true vine.',
    practices: ['Ego sum vitis vera, I am the true vine', 'ut fructum plus afferat, that it may bear more fruit'],
    passage: { reference: 'John 15:1–3', href: john15 },
    status: 'ready',
    notes: [
      {
        title: 'That it may bear more fruit',
        body: 'ut afferat is purpose: he prunes the branch that bears fruit so that it may bear more. tollet and purgabit are future. He is the true vine, and his Father is the husbandman. They are clean because of the word he has spoken.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'I am the true vine, and my Father is the husbandman.',
        lines: [
          { form: 'Ego sum vitis vera, et Pater meus agricola est', sound: 'EH-goh soom VEE-tees VEH-rah, et PAH-ter MEH-oos ah-GREE-koh-lah est', gloss: 'I am the true vine, and my Father is the husbandman', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'The words',
        body: 'Every branch in him that does not bear fruit, he will take away. Every branch that bears fruit, he will prune.',
        lines: [
          { form: 'Omnem palmitem in me non ferentem fructum, tollet eum', sound: 'OM-nem PAHL-mee-tem een meh non feh-REN-tem FROOK-toom, TOL-let EH-oom', gloss: 'Every branch in me not bearing fruit, he will take away' },
          { form: 'et omnem qui fert fructum, purgabit eum, ut fructum plus afferat', sound: 'et OM-nem kwee fert FROOK-toom, poor-GAH-beet EH-oom, oot FROOK-toom ploos ahf-FEH-raht', gloss: 'and every one that bears fruit, he will prune, that it may bear more fruit' },
        ],
      },
      {
        title: 'That it may bear more fruit',
        body: 'ut with the subjunctive afferat names the purpose of the pruning.',
        lines: [
          { form: 'ut fructum plus afferat', sound: 'oot FROOK-toom ploos ahf-FEH-raht', gloss: 'that it may bear more fruit' },
          { form: 'Jam vos mundi estis propter sermonem quem locutus sum vobis', sound: 'yahm vohs MOON-dee EHS-tees PROP-ter SER-moh-nem kwem loh-KOO-toos soom VOH-bees', gloss: 'Now you are clean because of the word which I have spoken to you', href: '/lexicon/L0039' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the vine.',
        lines: [
          { form: 'Ego sum vitis vera', sound: 'EH-goh soom VEE-tees VEH-rah', gloss: 'I am the true vine' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut fructum plus afferat mean?', answer: 'That it may bear more fruit. ut with the subjunctive names the purpose.' },
      { prompt: 'What does Ego sum vitis vera mean?', answer: 'I am the true vine.' },
      { prompt: 'How do you say purgabit?', answer: 'poor-GAH-beet.' },
    ],
  }
}

function unlessItAbide(): CourseLesson {
  return {
    slug: 'unless-it-abide',
    title: 'Unless it abide',
    aim: 'Hear nisi manserit in vite as unless it abide in the vine.',
    practices: ['nisi manserit in vite, unless it abide in the vine', 'quia sine me nihil potestis facere, because without me you can do nothing'],
    passage: { reference: 'John 15:4–6', href: john15 },
    status: 'ready',
    notes: [
      {
        title: 'Unless it abide',
        body: 'manserit is future perfect. The branch cannot bear fruit of itself unless it has abided in the vine. The same line is given to them: unless you abide in me. If anyone does not abide in him, he is cast out as a branch.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Abide in me, and I in you. As the branch cannot bear fruit of itself unless it abide in the vine, so neither can you, unless you abide in me.',
        lines: [
          { form: 'Manete in me, et ego in vobis', sound: 'MAH-neh-teh een meh, et EH-goh een VOH-bees', gloss: 'Abide in me, and I in you' },
          { form: 'Sicut palmes non potest fere fructum a semetipso, nisi manserit in vite', sound: 'SEE-koot PAHL-mehs non POH-test FEH-reh FROOK-toom ah seh-meh-TEEP-soh, NEE-see MAHN-seh-reet een VEE-teh', gloss: 'As the branch cannot bear fruit of itself, unless it abide in the vine' },
        ],
      },
      {
        title: 'The words',
        body: 'He is the vine. They are the branches. The one who abides in him, and he in that one, bears much fruit.',
        lines: [
          { form: 'Ego sum vitis, vos palmites', sound: 'EH-goh soom VEE-tees, vohs PAHL-mee-tehs', gloss: 'I am the vine, you are the branches' },
          { form: 'quia sine me nihil potestis facere', sound: 'KWEE-ah SEE-neh meh NEE-heel poh-TEHS-tees FAH-cheh-reh', gloss: 'because without me you can do nothing' },
        ],
      },
      {
        title: 'Unless it abide',
        body: 'nisi manserit sets the condition as something that will have been done. Without that abiding, the branch is cast out and withers.',
        lines: [
          { form: 'sic nec vos, nisi in me manseritis', sound: 'seek nek vohs, NEE-see een meh mahn-seh-REE-tees', gloss: 'so neither you, unless you abide in me' },
          { form: 'Si quis in me non manserit, mittetur foras sicut palmes', sound: 'see kwees een meh non MAHN-seh-reet, meet-TEH-toor FOH-rahs SEE-koot PAHL-mehs', gloss: 'If anyone does not abide in me, he will be cast out as a branch' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Without me you can do nothing.',
        lines: [
          { form: 'sine me nihil potestis facere', sound: 'SEE-neh meh NEE-heel poh-TEHS-tees FAH-cheh-reh', gloss: 'without me you can do nothing' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does nisi manserit in vite mean?', answer: 'Unless it abide in the vine. manserit is future perfect.' },
      { prompt: 'What does sine me nihil potestis facere mean?', answer: 'Without me you can do nothing.' },
      { prompt: 'How do you say manserit?', answer: 'MAHN-seh-reet.' },
    ],
  }
}

function whateverYouWish(): CourseLesson {
  return {
    slug: 'whatever-you-wish',
    title: 'Whatever you wish',
    aim: 'Hear quodcumque volueritis petetis as whatever you wish, you shall ask.',
    practices: ['quodcumque volueritis petetis, whatever you wish, you shall ask', 'ut fructum plurimum afferatis, that you bear much fruit'],
    passage: { reference: 'John 15:7–8', href: john15 },
    status: 'ready',
    notes: [
      {
        title: 'Whatever you wish',
        body: 'volueritis is future perfect, and petetis is future. If they abide in him and his words abide in them, whatever they have wished they shall ask, and it shall be done for them. In this his Father is glorified, that they bear much fruit.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'If you abide in me, and my words abide in you, ask whatever you wish, and it shall be done for you.',
        lines: [
          { form: 'Si manseritis in me, et verba mea in vobis manserint', sound: 'see mahn-seh-REE-tees een meh, et VER-bah MEH-ah een VOH-bees MAHN-seh-reent', gloss: 'If you abide in me, and my words abide in you' },
          { form: 'quodcumque volueritis petetis, et fiet vobis', sound: 'kwod-KOOM-kweh voh-loo-eh-REE-tees PEH-teh-tees, et FEE-et VOH-bees', gloss: 'whatever you wish you shall ask, and it shall be done for you' },
        ],
      },
      {
        title: 'The words',
        body: 'In this his Father is glorified.',
        lines: [
          { form: 'In hoc clarificatus est Pater meus', sound: 'een hok klah-ree-fee-KAH-toos est PAH-ter MEH-oos', gloss: 'In this my Father is glorified', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Whatever you wish',
        body: 'The future perfect volueritis names the wish as settled. petetis is the asking that follows. The purpose of the glory is the much fruit, and that they become his disciples.',
        lines: [
          { form: 'ut fructum plurimum afferatis, et efficiamini mei discipuli', sound: 'oot FROOK-toom PLOO-ree-moom ahf-feh-RAH-tees, et ef-fee-chee-AH-mee-nee MEH-ee dee-SHEE-poo-lee', gloss: 'that you bear much fruit, and become my disciples', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the asking.',
        lines: [
          { form: 'quodcumque volueritis petetis', sound: 'kwod-KOOM-kweh voh-loo-eh-REE-tees PEH-teh-tees', gloss: 'whatever you wish, you shall ask' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quodcumque volueritis petetis mean?', answer: 'Whatever you wish, you shall ask. volueritis is future perfect, and petetis is future.' },
      { prompt: 'What does In hoc clarificatus est Pater meus mean?', answer: 'In this my Father is glorified.' },
      { prompt: 'How do you say volueritis and discipuli?', answer: 'voh-loo-eh-REE-tees. dee-SHEE-poo-lee. sc before i is sh.' },
    ],
  }
}

function abideInMyLove(): CourseLesson {
  return {
    slug: 'abide-in-my-love',
    title: 'Abide in my love',
    aim: 'Hear Manete in dilectione mea as Abide in my love.',
    practices: ['Manete in dilectione mea, Abide in my love', 'manebitis in dilectione mea, you will abide in my love'],
    passage: { reference: 'John 15:9–11', href: john15 },
    status: 'ready',
    notes: [
      {
        title: 'Abide',
        body: 'Manete is the command. manebitis is the future: if they keep his commandments, they will abide in his love, as he has kept his Father commandments and abides in his love. He has spoken these things so that his joy may be in them.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'As the Father has loved me, I also have loved you. Abide in my love.',
        lines: [
          { form: 'Sicut dilexit me Pater, et ego dilexi vos', sound: 'SEE-koot dee-LEK-seet meh PAH-ter, et EH-goh dee-LEK-see vohs', gloss: 'As the Father has loved me, I also have loved you', href: '/lexicon/L0031' },
          { form: 'Manete in dilectione mea', sound: 'MAH-neh-teh een dee-lek-tsee-OH-neh MEH-ah', gloss: 'Abide in my love' },
        ],
      },
      {
        title: 'The words',
        body: 'If they keep his commandments, they will abide in his love.',
        lines: [
          { form: 'Si præcepta mea servaveritis, manebitis in dilectione mea', sound: 'see preh-CHEP-tah MEH-ah ser-vah-veh-REE-tees, mah-neh-BEE-tees een dee-lek-tsee-OH-neh MEH-ah', gloss: 'If you keep my commandments, you will abide in my love', note: 'æ is eh.' },
          { form: 'sicut et ego Patris mei præcepta servavi, et maneo in ejus dilectione', sound: 'SEE-koot et EH-goh PAH-trees MEH-ee preh-CHEP-tah SER-vah-vee, et MAH-neh-oh een EH-yoos dee-lek-tsee-OH-neh', gloss: 'as I also have kept my Father commandments, and abide in his love', note: 'æ is eh.', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Abide',
        body: 'The command is present. The keeping is future perfect, servaveritis, and the abiding that follows is future, manebitis.',
        lines: [
          { form: 'Hæc locutus sum vobis: ut gaudium meum in vobis sit, et gaudium vestrum impleatur', sound: 'hek loh-KOO-toos soom VOH-bees: oot GOW-dee-oom MEH-oom een VOH-bees seet, et GOW-dee-oom VEHS-troom eem-pleh-AH-toor', gloss: 'These things I have spoken to you, that my joy may be in you, and your joy may be filled' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Abide in my love.',
        lines: [
          { form: 'Manete in dilectione mea', sound: 'MAH-neh-teh een dee-lek-tsee-OH-neh MEH-ah', gloss: 'Abide in my love' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Manete in dilectione mea mean?', answer: 'Abide in my love. Manete is the command.' },
      { prompt: 'What does Si præcepta mea servaveritis, manebitis in dilectione mea mean?', answer: 'If you keep my commandments, you will abide in my love.' },
      { prompt: 'How do you say præcepta?', answer: 'preh-CHEP-tah. æ is eh. c before e is ch.' },
    ],
  }
}

function greaterLove(): CourseLesson {
  return {
    slug: 'greater-love',
    title: 'Greater love',
    aim: 'Hear Majorem hac dilectionem nemo habet as Greater love than this no one has.',
    practices: ['Majorem hac dilectionem, greater love than this', 'ut animam suam ponat, that he lay down his life'],
    passage: { reference: 'John 15:12–14', href: john15 },
    status: 'ready',
    notes: [
      {
        title: 'Than this',
        body: 'hac is ablative, the standard of the comparison. Majorem hac dilectionem is a greater love than this. The love is this: that a man lay down his life for his friends. You are my friends if you do the things I command you.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'This is my commandment, that you love one another, as I have loved you.',
        lines: [
          { form: 'Hoc est præceptum meum, ut diligatis invicem, sicut dilexi vos', sound: 'hok est preh-CHEP-toom MEH-oom, oot dee-lee-GAH-tees EEN-vee-chem, SEE-koot dee-LEK-see vohs', gloss: 'This is my commandment, that you love one another, as I have loved you', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'Greater love than this no one has.',
        lines: [
          { form: 'Majorem hac dilectionem nemo habet', sound: 'MAH-yoh-rem hahk dee-lek-tsee-OH-nem NEH-moh HAH-bet', gloss: 'Greater love than this no one has', note: 'ti before a vowel is ts.', href: '/lexicon/L0030' },
        ],
      },
      {
        title: 'Than this',
        body: 'hac is the ablative beside the comparative majorem. The content of that love is the laying down of life. animam is the object.',
        lines: [
          { form: 'ut animam suam ponat qui pro amicis suis', sound: 'oot AH-nee-mahm SOO-ahm POH-naht kwee proh AH-mee-chees SOO-ees', gloss: 'that a man lay down his life for his friends', href: '/lexicon/L0016' },
          { form: 'Vos amici mei estis, si feceritis quæ ego præcipio vobis', sound: 'vohs AH-mee-chee MEH-ee EHS-tees, see feh-cheh-REE-tees kweh EH-goh preh-CHEE-pee-oh VOH-bees', gloss: 'You are my friends, if you do the things which I command you', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the comparison.',
        lines: [
          { form: 'Majorem hac dilectionem nemo habet', sound: 'MAH-yoh-rem hahk dee-lek-tsee-OH-nem NEH-moh HAH-bet', gloss: 'Greater love than this no one has' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Majorem hac dilectionem nemo habet mean?', answer: 'Greater love than this no one has. hac is ablative, the standard of the comparison.' },
      { prompt: 'What does ut animam suam ponat mean?', answer: 'That he lay down his life.' },
      { prompt: 'How do you say dilectionem and præceptum?', answer: 'dee-lek-tsee-OH-nem. ti before a vowel is ts. preh-CHEP-toom. æ is eh.' },
    ],
  }
}

function iChoseYou(): CourseLesson {
  return {
    slug: 'i-chose-you',
    title: 'I chose you',
    aim: 'Hear Non vos me elegistis as You did not choose me.',
    practices: ['Non vos me elegistis, You did not choose me', 'servus nescit quid faciat dominus ejus, the servant does not know what his lord does'],
    passage: { reference: 'John 15:15–17', href: john15 },
    status: 'ready',
    notes: [
      {
        title: 'You did not choose me',
        body: 'elegistis is perfect. The choosing was his, not theirs. quid faciat is an indirect question, and faciat is subjunctive. He no longer calls them servants. He has called them friends, because all things he has heard from his Father he has made known to them.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'I will no longer call you servants, because the servant does not know what his lord does.',
        lines: [
          { form: 'Jam non dicam vos servos', sound: 'yahm non DEE-kahm vohs SER-vohs', gloss: 'I will no longer call you servants' },
          { form: 'quia servus nescit quid faciat dominus ejus', sound: 'KWEE-ah SER-voos NEH-sheet kweed FAH-chee-aht DOH-mee-noos EH-yoos', gloss: 'because the servant does not know what his lord does', note: 'sc before i is sh.', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'The words',
        body: 'He has called them friends. All things he has heard from his Father he has made known to them.',
        lines: [
          { form: 'Vos autem dixi amicos', sound: 'vohs OW-tem DEEK-see AH-mee-kohs', gloss: 'But I have called you friends' },
          { form: 'quia omnia quæcumque audivi a Patre meo, nota feci vobis', sound: 'KWEE-ah OM-nee-ah kweh-KOOM-kweh OW-dee-vee ah PAH-treh MEH-oh, NOH-tah FEH-chee VOH-bees', gloss: 'because all things whatever I have heard from my Father, I have made known to you', note: 'æ is eh.', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'You did not choose me',
        body: 'The perfect elegistis and elegi settle who did the choosing. He chose them and appointed them that they should go and bear fruit.',
        lines: [
          { form: 'Non vos me elegistis, sed ego elegi vos', sound: 'non vohs meh eh-leh-JEES-tees, sed EH-goh EH-leh-jee vohs', gloss: 'You did not choose me, but I chose you' },
          { form: 'Hæc mando vobis: ut diligatis invicem', sound: 'hek MAHN-doh VOH-bees: oot dee-lee-GAH-tees EEN-vee-chem', gloss: 'These things I command you: that you love one another' },
        ],
      },
      {
        title: 'Say it again',
        body: 'You did not choose me.',
        lines: [
          { form: 'Non vos me elegistis', sound: 'non vohs meh eh-leh-JEES-tees', gloss: 'You did not choose me' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Non vos me elegistis mean?', answer: 'You did not choose me. elegistis is perfect.' },
      { prompt: 'What does quid faciat dominus ejus mean?', answer: 'What his lord does. faciat is subjunctive in the indirect question.' },
      { prompt: 'How do you say nescit and elegistis?', answer: 'NEH-sheet. sc before i is sh. eh-leh-JEES-tees.' },
    ],
  }
}

function ifTheWorldHates(): CourseLesson {
  return {
    slug: 'if-the-world-hates',
    title: 'If the world hates',
    aim: 'Hear Si mundus vos odit as If the world hates you.',
    practices: ['Si mundus vos odit, If the world hates you', 'non est servus major domino suo, a servant is not greater than his lord'],
    passage: { reference: 'John 15:18–21', href: john15 },
    status: 'ready',
    notes: [
      {
        title: 'If the world hates you',
        body: 'odit is indicative. The hatred is the present fact, and scitote tells them to know it: the world hated him before it hated them. If they were of the world, the world would love its own. A servant is not greater than his lord.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'If the world hates you, know that it hated me before you.',
        lines: [
          { form: 'Si mundus vos odit, scitote quia me priorem vobis odio habuit', sound: 'see MOON-doos vohs OH-deet, shee-TOH-teh KWEE-ah meh PREE-oh-rem VOH-bees OH-dee-oh hah-BOO-eet', gloss: 'If the world hates you, know that it hated me before you', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'If they had been of the world, the world would love what was its own. Because they are not of the world, the world hates them.',
        lines: [
          { form: 'Si de mundo fuissetis, mundus quod suum erat diligeret', sound: 'see deh MOON-doh foo-EES-seh-tees, MOON-doos kwod SOO-oom EH-raht dee-LEE-jeh-ret', gloss: 'If you had been of the world, the world would love what was its own' },
          { form: 'propterea odit vos mundus', sound: 'prop-TEH-reh-ah OH-deet vohs MOON-doos', gloss: 'therefore the world hates you' },
        ],
      },
      {
        title: 'A servant is not greater',
        body: 'domino is ablative beside major. He told them this word before. If they persecuted him, they will persecute them also.',
        lines: [
          { form: 'Mementote sermonis mei, quem ego dixi vobis', sound: 'meh-MEN-toh-teh SER-moh-nees MEH-ee, kwem EH-goh DEEK-see VOH-bees', gloss: 'Remember my word, which I said to you', href: '/lexicon/L0039' },
          { form: 'non est servus major domino suo', sound: 'non est SER-voos MAH-yor DOH-mee-noh SOO-oh', gloss: 'a servant is not greater than his lord', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'Say it again',
        body: 'They will do all these things because of his name.',
        lines: [
          { form: 'Sed hæc omnia facient vobis propter nomen meum: quia nesciunt eum qui misit me', sound: 'sed hek OM-nee-ah fah-CHEE-ent VOH-bees PROP-ter NOH-men MEH-oom: KWEE-ah neh-SHEE-oont EH-oom kwee MEE-seet meh', gloss: 'But all these things they will do to you because of my name, because they do not know him who sent me', note: 'sc before i is sh.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Si mundus vos odit mean?', answer: 'If the world hates you. odit is indicative.' },
      { prompt: 'What does non est servus major domino suo mean?', answer: 'A servant is not greater than his lord. domino is ablative beside major.' },
      { prompt: 'How do you say scitote and nesciunt?', answer: 'shee-TOH-teh. sc before i is sh. neh-SHEE-oont. The i is long.' },
    ],
  }
}

function ifIHadNotCome(): CourseLesson {
  return {
    slug: 'if-i-had-not-come',
    title: 'If I had not come',
    aim: 'Hear Si non venissem as If I had not come.',
    practices: ['Si non venissem, If I had not come', 'peccatum non haberent, they would not have sin'],
    passage: { reference: 'John 15:22–25', href: john15 },
    status: 'ready',
    notes: [
      {
        title: 'If I had not come',
        body: 'venissem and haberent are subjunctive. The coming did happen, and the sin remains. If he had not come and spoken to them, they would not have sin. Now they have no excuse. This is so that the word written in their law may be fulfilled: They hated me without a cause.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'If I had not come and spoken to them, they would not have sin. Now they have no excuse for their sin.',
        lines: [
          { form: 'Si non venissem, et locutus fuissem eis, peccatum non haberent', sound: 'see non veh-NEES-sem, et loh-KOO-toos foo-EES-sem EH-ees, pek-KAH-toom non hah-BEH-rent', gloss: 'If I had not come and spoken to them, they would not have sin', href: '/lexicon/L0023' },
          { form: 'nunc autem excusationem non habent de peccato suo', sound: 'noonk OW-tem eks-koo-sah-tsee-OH-nem non HAH-bent deh pek-KAH-toh SOO-oh', gloss: 'but now they have no excuse for their sin', href: '/lexicon/L0023' },
        ],
      },
      {
        title: 'The words',
        body: 'He who hates him hates his Father also. If he had not done works among them which no other did, they would not have sin.',
        lines: [
          { form: 'Qui me odit, et Patrem meum odit', sound: 'kwee meh OH-deet, et PAH-trem MEH-oom OH-deet', gloss: 'He who hates me hates my Father also', href: '/lexicon/L0031' },
          { form: 'Si opera non fecissem in eis quæ nemo alius fecit, peccatum non haberent', sound: 'see OH-peh-rah non feh-CHEES-sem een EH-ees kweh NEH-moh AH-lee-oos FEH-cheet, pek-KAH-toom non hah-BEH-rent', gloss: 'If I had not done among them works which no other did, they would not have sin', note: 'æ is eh.', href: '/lexicon/L0023' },
        ],
      },
      {
        title: 'The word in their law',
        body: 'ut adimpleatur names the purpose. The word stands written in their law.',
        lines: [
          { form: 'Sed ut adimpleatur sermo, qui in lege eorum scriptus est', sound: 'sed oot ah-deem-pleh-AH-toor SER-moh, kwee een LEH-jeh eh-OH-room SKREEP-toos est', gloss: 'But that the word may be fulfilled which is written in their law', href: '/lexicon/L0039' },
          { form: 'Quia odio habuerunt me gratis', sound: 'KWEE-ah OH-dee-oh hah-boo-EH-roont meh GRAH-tees', gloss: 'They hated me without a cause' },
        ],
      },
      {
        title: 'Say it again',
        body: 'If I had not come.',
        lines: [
          { form: 'Si non venissem, et locutus fuissem eis, peccatum non haberent', sound: 'see non veh-NEES-sem, et loh-KOO-toos foo-EES-sem EH-ees, pek-KAH-toom non hah-BEH-rent', gloss: 'If I had not come and spoken to them, they would not have sin' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Si non venissem, et locutus fuissem eis, peccatum non haberent mean?', answer: 'If I had not come and spoken to them, they would not have sin. venissem is pluperfect subjunctive.' },
      { prompt: 'What does in lege eorum scriptus est mean?', answer: 'It is written in their law.' },
      { prompt: 'How do you say venissem and peccatum?', answer: 'veh-NEES-sem. pek-KAH-toom.' },
    ],
  }
}

function heWillBearWitness(): CourseLesson {
  return {
    slug: 'he-will-bear-witness',
    title: 'He will bear witness',
    aim: 'Hear ille testimonium perhibebit de me as he will bear witness of me.',
    practices: ['Spiritum veritatis, the Spirit of truth', 'ille testimonium perhibebit de me, he will bear witness of me'],
    passage: { reference: 'John 15:26–27', href: john15 },
    status: 'ready',
    notes: [
      {
        title: 'He will bear witness',
        body: 'perhibebit is future. When the Paraclete has come, the Spirit of truth who proceeds from the Father, he will bear witness of him. And they also will bear witness, because they have been with him from the beginning.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When the Paraclete has come, whom I will send you from the Father, the Spirit of truth who proceeds from the Father, he will bear witness of me.',
        lines: [
          { form: 'Cum autem venerit Paraclitus, quem ego mittam vobis a Patre', sound: 'koom OW-tem VEH-neh-reet pah-RAH-klee-toos, kwem EH-goh MEET-tahm VOH-bees ah PAH-treh', gloss: 'But when the Paraclete has come, whom I will send you from the Father', href: '/lexicon/L0031' },
          { form: 'Spiritum veritatis, qui a Patre procedit', sound: 'SPEE-ree-toom veh-ree-TAH-tees, kwee ah PAH-treh proh-CHEH-deet', gloss: 'the Spirit of truth, who proceeds from the Father', href: '/lexicon/L0015' },
        ],
      },
      {
        title: 'The words',
        body: 'He will bear witness. They also will bear witness.',
        lines: [
          { form: 'ille testimonium perhibebit de me', sound: 'EEL-leh tehs-tee-MOH-nee-oom per-hee-BEH-beet deh meh', gloss: 'he will bear witness of me' },
          { form: 'et vos testimonium perhibebitis, quia ab initio mecum estis', sound: 'et vohs tehs-tee-MOH-nee-oom per-hee-beh-BEE-tees, KWEE-ah ahb ee-NEE-tsee-oh MEH-koom EHS-tees', gloss: 'and you will bear witness, because from the beginning you are with me' },
        ],
      },
      {
        title: 'He will bear witness',
        body: 'venerit is future perfect: when he has come. perhibebit and perhibebitis are future: the witness follows.',
        lines: [
          { form: 'qui a Patre procedit', sound: 'kwee ah PAH-treh proh-CHEH-deet', gloss: 'who proceeds from the Father', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Say it again',
        body: 'The Spirit of truth.',
        lines: [
          { form: 'Spiritum veritatis', sound: 'SPEE-ree-toom veh-ree-TAH-tees', gloss: 'the Spirit of truth', href: '/lexicon/L0018' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ille testimonium perhibebit de me mean?', answer: 'He will bear witness of me. perhibebit is future.' },
      { prompt: 'What does Spiritum veritatis mean?', answer: 'The Spirit of truth.' },
      { prompt: 'How do you say perhibebit and veritatis?', answer: 'per-hee-BEH-beet. veh-ree-TAH-tees.' },
    ],
  }
}

function theyWillPutYouOut(): CourseLesson {
  return {
    slug: 'they-will-put-you-out',
    title: 'They will put you out',
    aim: 'Hear Absque synagogis facient vos as They will put you out of the synagogues.',
    practices: ['Absque synagogis facient vos, They will put you out of the synagogues', 'ut non scandalizemini, that you may not be scandalized'],
    passage: { reference: 'John 16:1–4', href: john16 },
    status: 'ready',
    notes: [
      {
        title: 'Out of the synagogues',
        body: 'Absque takes the ablative synagogis. They will make them people outside the synagogues. The hour comes when everyone who kills them will think he is offering service to God. He has said these things so that they may not be scandalized, and so that when the hour has come they may remember.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'These things I have spoken to you, that you may not be scandalized.',
        lines: [
          { form: 'Hæc locutus sum vobis, ut non scandalizemini', sound: 'hek loh-KOO-toos soom VOH-bees, oot non skahn-dah-lee-DZEH-mee-nee', gloss: 'These things I have spoken to you, that you may not be scandalized', note: 'sc before a is sk.' },
        ],
      },
      {
        title: 'The words',
        body: 'They will put them out of the synagogues. The hour comes when the one who kills them will think he offers service to God.',
        lines: [
          { form: 'Absque synagogis facient vos', sound: 'AHBS-kweh see-NAH-goh-jees fah-CHEE-ent vohs', gloss: 'They will put you out of the synagogues' },
          { form: 'ut omnis qui interficit vos arbitretur obsequium se præstare Deo', sound: 'oot OM-nees kwee een-TER-fee-cheet vohs ahr-bee-TREH-toor ob-SEH-kwee-oom seh pres-TAH-reh DEH-oh', gloss: 'that everyone who kills you will think he is offering service to God', note: 'æ is eh.', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'Out of the synagogues',
        body: 'They will do these things because they have not known the Father, nor him. He has spoken beforehand so that they may remember.',
        lines: [
          { form: 'Et hæc facient vobis, quia non noverunt Patrem, neque me', sound: 'et hek fah-CHEE-ent VOH-bees, KWEE-ah non noh-VEH-roont PAH-trem, NEH-kweh meh', gloss: 'And these things they will do to you, because they have not known the Father, nor me', href: '/lexicon/L0031' },
          { form: 'ut cum venerit hora eorum, reminiscamini quia ego dixi vobis', sound: 'oot koom VEH-neh-reet HOH-rah eh-OH-room, reh-mee-nees-KAH-mee-nee KWEE-ah EH-goh DEEK-see VOH-bees', gloss: 'that when their hour has come, you may remember that I told you' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Out of the synagogues.',
        lines: [
          { form: 'Absque synagogis facient vos', sound: 'AHBS-kweh see-NAH-goh-jees fah-CHEE-ent vohs', gloss: 'They will put you out of the synagogues' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Absque synagogis facient vos mean?', answer: 'They will put you out of the synagogues. Absque takes the ablative.' },
      { prompt: 'What does ut non scandalizemini mean?', answer: 'That you may not be scandalized.' },
      { prompt: 'How do you say synagogis and præstare?', answer: 'see-NAH-goh-jees. g before i is j. pres-TAH-reh.' },
    ],
  }
}

function itIsBetter(): CourseLesson {
  return {
    slug: 'it-is-better',
    title: 'It is better',
    aim: 'Hear si enim non abiero, Paraclitus non veniet as for if I do not go, the Paraclete will not come.',
    practices: ['expedit vobis ut ego vadam, it is better for you that I go', 'si enim non abiero, Paraclitus non veniet ad vos, for if I do not go, the Paraclete will not come to you'],
    passage: { reference: 'John 16:5–7', href: john16 },
    status: 'ready',
    notes: [
      {
        title: 'If I do not go',
        body: 'abiero is future perfect, and veniet is future. If he does not go, the Paraclete will not come. If he goes, he will send him. It is better for them that he go. Sorrow has filled their heart because he has said these things. The i of veniet is stressed, so the t stays t.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Now I go to him who sent me, and none of you asks me, Where are you going?',
        lines: [
          { form: 'Et nunc vado ad eum qui misit me', sound: 'et noonk VAH-doh ahd EH-oom kwee MEE-seet meh', gloss: 'And now I go to him who sent me' },
          { form: 'et nemo ex vobis interrogat me: Quo vadis?', sound: 'et NEH-moh eks VOH-bees een-TER-roh-gaht meh: kwoh VAH-dees?', gloss: 'and none of you asks me: Where are you going?' },
        ],
      },
      {
        title: 'The words',
        body: 'Because he has said these things, sorrow has filled their heart. He tells them the truth.',
        lines: [
          { form: 'sed quia hæc locutus sum vobis, tristitia implevit cor vestrum', sound: 'sed KWEE-ah hek loh-KOO-toos soom VOH-bees, trees-TEE-tsee-ah eem-PLEH-veet kor VEHS-troom', gloss: 'but because I have spoken these things to you, sorrow has filled your heart' },
          { form: 'Sed ego veritatem dico vobis', sound: 'sed EH-goh veh-REE-tah-tem DEE-koh VOH-bees', gloss: 'But I tell you the truth', href: '/lexicon/L0018' },
        ],
      },
      {
        title: 'If I do not go',
        body: 'The future perfect abiero is the going, seen as complete. veniet is the coming that depends on it.',
        lines: [
          { form: 'expedit vobis ut ego vadam', sound: 'EKS-peh-deet VOH-bees oot EH-goh VAH-dahm', gloss: 'it is better for you that I go' },
          { form: 'si enim non abiero, Paraclitus non veniet ad vos', sound: 'see EH-neem non ah-BEE-eh-roh, pah-RAH-klee-toos non veh-NEE-et ahd vohs', gloss: 'for if I do not go, the Paraclete will not come to you' },
          { form: 'si autem abiero, mittam eum ad vos', sound: 'see OW-tem ah-BEE-eh-roh, MEET-tahm EH-oom ahd vohs', gloss: 'but if I go, I will send him to you' },
        ],
      },
      {
        title: 'Say it again',
        body: 'If I do not go, he will not come.',
        lines: [
          { form: 'si enim non abiero, Paraclitus non veniet ad vos', sound: 'see EH-neem non ah-BEE-eh-roh, pah-RAH-klee-toos non veh-NEE-et ahd vohs', gloss: 'for if I do not go, the Paraclete will not come to you' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does si enim non abiero, Paraclitus non veniet ad vos mean?', answer: 'For if I do not go, the Paraclete will not come to you. abiero is future perfect, and veniet is future.' },
      { prompt: 'What does expedit vobis ut ego vadam mean?', answer: 'It is better for you that I go.' },
      { prompt: 'How do you say veniet and abiero?', answer: 'veh-NEE-et. The stressed i keeps t. ah-BEE-eh-roh.' },
    ],
  }
}

function heWillConvict(): CourseLesson {
  return {
    slug: 'he-will-convict',
    title: 'He will convict',
    aim: 'Hear arguet mundum de peccato as he will convict the world of sin.',
    practices: ['de peccato, et de justitia, et de judicio, of sin, and of justice, and of judgment', 'quia non crediderunt in me, because they have not believed in me'],
    passage: { reference: 'John 16:8–11', href: john16 },
    status: 'ready',
    notes: [
      {
        title: 'Of sin, of justice, of judgment',
        body: 'de with the ablative names the charge. He will convict the world of sin, of justice, and of judgment. Of sin, because they have not believed in him. Of justice, because he goes to the Father. Of judgment, because the ruler of this world has already been judged.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'And when he has come, he will convict the world of sin, and of justice, and of judgment.',
        lines: [
          { form: 'Et cum venerit ille, arguet mundum de peccato, et de justitia, et de judicio', sound: 'et koom VEH-neh-reet EEL-leh, ahr-GOO-et MOON-doom deh pek-KAH-toh, et deh yoos-TEE-tsee-ah, et deh yoo-DEE-chee-oh', gloss: 'And when he has come, he will convict the world of sin, and of justice, and of judgment', note: 'ti before a vowel is ts.', href: '/lexicon/L0006' },
        ],
      },
      {
        title: 'The words',
        body: 'Of sin, because they did not believe in him. Of justice, because he goes to the Father and they will see him no more.',
        lines: [
          { form: 'De peccato quidem, quia non crediderunt in me', sound: 'deh pek-KAH-toh KWEE-dem, KWEE-ah non kreh-dee-DEH-roont een meh', gloss: 'Of sin indeed, because they have not believed in me', href: '/lexicon/L0023' },
          { form: 'De justitia vero, quia ad Patrem vado, et jam non videbitis me', sound: 'deh yoos-TEE-tsee-ah VEH-roh, KWEE-ah ahd PAH-trem VAH-doh, et yahm non vee-deh-BEE-tees meh', gloss: 'But of justice, because I go to the Father, and you will see me no more', note: 'ti before a vowel is ts.', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Of judgment',
        body: 'The third charge is judgment. The ruler of this world has already been judged.',
        lines: [
          { form: 'De judicio autem, quia princeps hujus mundi jam judicatus est', sound: 'deh yoo-DEE-chee-oh OW-tem, KWEE-ah PREEN-cheps HOO-yoos MOON-dee yahm yoo-dee-KAH-toos est', gloss: 'And of judgment, because the ruler of this world has already been judged' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Of sin, of justice, and of judgment.',
        lines: [
          { form: 'de peccato, et de justitia, et de judicio', sound: 'deh pek-KAH-toh, et deh yoos-TEE-tsee-ah, et deh yoo-DEE-chee-oh', gloss: 'of sin, and of justice, and of judgment' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does arguet mundum de peccato, et de justitia, et de judicio mean?', answer: 'He will convict the world of sin, and of justice, and of judgment. de takes the ablative.' },
      { prompt: 'What does quia non crediderunt in me mean?', answer: 'Because they have not believed in me.' },
      { prompt: 'How do you say justitia and videbitis?', answer: 'yoos-TEE-tsee-ah. ti before a vowel is ts. vee-deh-BEE-tees.' },
    ],
  }
}

function ofMine(): CourseLesson {
  return {
    slug: 'of-mine',
    title: 'Of mine',
    aim: 'Hear de meo accipiet as he will receive of mine.',
    practices: ['de meo accipiet, he will receive of mine', 'docebit vos omnem veritatem, he will teach you all truth'],
    passage: { reference: 'John 16:12–15', href: john16 },
    status: 'ready',
    notes: [
      {
        title: 'Of mine',
        body: 'de meo is of what is mine. accipiet is future: he will receive of mine and declare it to them. When the Spirit of truth has come, he will teach them all truth. He will not speak from himself. All things whatever the Father has are his.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'I have yet many things to say to you, but you cannot bear them now.',
        lines: [
          { form: 'Adhuc multa habeo vobis dicere, sed non potestis portare modo', sound: 'AHD-hook MOOL-tah HAH-beh-oh VOH-bees DEE-cheh-reh, sed non poh-TEHS-tees por-TAH-reh MOH-doh', gloss: 'I have yet many things to say to you, but you cannot bear them now' },
        ],
      },
      {
        title: 'The words',
        body: 'When he, the Spirit of truth, has come, he will teach them all truth. Whatever he hears he will speak.',
        lines: [
          { form: 'Cum autem venerit ille Spiritus veritatis, docebit vos omnem veritatem', sound: 'koom OW-tem VEH-neh-reet EEL-leh SPEE-ree-toos veh-ree-TAH-tees, doh-CHEH-beet vohs OM-nem veh-REE-tah-tem', gloss: 'But when he, the Spirit of truth, has come, he will teach you all truth', note: 'c before e is ch.', href: '/lexicon/L0015' },
          { form: 'sed quæcumque audiet loquetur, et quæ ventura sunt annuntiabit vobis', sound: 'sed kweh-KOOM-kweh ow-DEE-et loh-KWEH-toor, et kweh ven-TOO-rah soont ahn-noon-tsee-AH-beet VOH-bees', gloss: 'but whatever he hears he will speak, and the things that are to come he will declare to you', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Of mine',
        body: 'He will glorify him, because he will receive of what is his. All things the Father has are his. Therefore he said, of mine he will receive.',
        lines: [
          { form: 'Ille me clarificabit, quia de meo accipiet, et annuntiabit vobis', sound: 'EEL-leh meh klah-ree-fee-KAH-beet, KWEE-ah deh MEH-oh aht-CHEE-pee-et, et ahn-noon-tsee-AH-beet VOH-bees', gloss: 'He will glorify me, because he will receive of mine, and will declare it to you', note: 'cc before i is t-ch.' },
          { form: 'Omnia quæcumque habet Pater, mea sunt', sound: 'OM-nee-ah kweh-KOOM-kweh HAH-bet PAH-ter, MEH-ah soont', gloss: 'All things whatever the Father has are mine', note: 'æ is eh.', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Say it again',
        body: 'He will receive of mine.',
        lines: [
          { form: 'quia de meo accipiet, et annuntiabit vobis', sound: 'KWEE-ah deh MEH-oh aht-CHEE-pee-et, et ahn-noon-tsee-AH-beet VOH-bees', gloss: 'because he will receive of mine, and will declare it to you' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does de meo accipiet mean?', answer: 'He will receive of mine. accipiet is future.' },
      { prompt: 'What does docebit vos omnem veritatem mean?', answer: 'He will teach you all truth.' },
      { prompt: 'How do you say accipiet and veritatem?', answer: 'aht-CHEE-pee-et. The i is short, so the stress is earlier, and cc before i is t-ch. veh-REE-tah-tem.' },
    ],
  }
}

function aLittleWhile(): CourseLesson {
  return {
    slug: 'a-little-while',
    title: 'A little while',
    aim: 'Hear Modicum, et jam non videbitis me as A little while, and you will not see me.',
    practices: ['Modicum, et jam non videbitis me, A little while, and you will not see me', 'nescimus quid loquitur, we do not know what he says'],
    passage: { reference: 'John 16:16–19', href: john16 },
    status: 'ready',
    notes: [
      {
        title: 'A little while',
        body: 'Modicum is a little while. videbitis is future: you will not see me, and again a little while and you will see me, because I go to the Father. The disciples ask one another what this is. In this line, quid loquitur stays indicative.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'A little while, and you will not see me; and again a little while, and you will see me, because I go to the Father.',
        lines: [
          { form: 'Modicum, et jam non videbitis me', sound: 'MOH-dee-koom, et yahm non vee-deh-BEE-tees meh', gloss: 'A little while, and you will not see me' },
          { form: 'et iterum modicum, et videbitis me: quia vado ad Patrem', sound: 'et EE-teh-room MOH-dee-koom, et vee-deh-BEE-tees meh: KWEE-ah VAH-doh ahd PAH-trem', gloss: 'and again a little while, and you will see me, because I go to the Father', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'The words',
        body: 'Some of his disciples said to one another, What is this that he says to us?',
        lines: [
          { form: 'Quid est hoc quod dicit nobis: Modicum, et non videbitis me', sound: 'kweed est hok kwod DEE-cheet NOH-bees: MOH-dee-koom, et non vee-deh-BEE-tees meh', gloss: 'What is this that he says to us: A little while, and you will not see me' },
          { form: 'Dicebant ergo: Quid est hoc quod dicit: Modicum?', sound: 'dee-CHEH-bahnt ER-goh: kweed est hok kwod DEE-cheet: MOH-dee-koom?', gloss: 'So they said: What is this that he says: A little while?' },
        ],
      },
      {
        title: 'What he says',
        body: 'nescimus quid loquitur keeps loquitur in the indicative. Jesus knew that they wanted to question him.',
        lines: [
          { form: 'nescimus quid loquitur', sound: 'neh-SHEE-moos kweed LOH-kwee-toor', gloss: 'we do not know what he says', note: 'sc before i is sh.' },
          { form: 'Cognovit autem Jesus, quia volebant eum interrogare', sound: 'koh-NYOH-veet OW-tem YEH-soos, KWEE-ah voh-LEH-bahnt EH-oom een-ter-roh-GAH-reh', gloss: 'But Jesus knew that they wanted to question him', note: 'gn is ny.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'A little while.',
        lines: [
          { form: 'Modicum, et jam non videbitis me', sound: 'MOH-dee-koom, et yahm non vee-deh-BEE-tees meh', gloss: 'A little while, and you will not see me' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Modicum, et jam non videbitis me mean?', answer: 'A little while, and you will not see me. videbitis is future.' },
      { prompt: 'What does nescimus quid loquitur mean?', answer: 'We do not know what he says. loquitur stays indicative.' },
      { prompt: 'How do you say videbitis and nescimus?', answer: 'vee-deh-BEE-tees. neh-SHEE-moos. sc before i is sh. The i is long.' },
    ],
  }
}

function sorrowIntoJoy(): CourseLesson {
  return {
    slug: 'sorrow-into-joy',
    title: 'Sorrow into joy',
    aim: 'Hear tristitia vestra vertetur in gaudium as your sorrow will be turned into joy.',
    practices: ['tristitia vestra vertetur in gaudium, your sorrow will be turned into joy', 'cum autem pepererit puerum, but when she has brought forth the child'],
    passage: { reference: 'John 16:20–22', href: john16 },
    status: 'ready',
    notes: [
      {
        title: 'Will be turned',
        body: 'vertetur is future. Their sorrow will be turned into joy. A woman when she is in labor has sorrow, because her hour has come. When she has brought forth the child, she no longer remembers the distress, for joy that a man is born into the world. He will see them again, and no one will take their joy from them.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'You will weep and lament, but the world will rejoice. You will be sorrowful, but your sorrow will be turned into joy.',
        lines: [
          { form: 'quia plorabitis, et flebitis vos, mundus autem gaudebit', sound: 'KWEE-ah ploh-rah-BEE-tees, et fleh-BEE-tees vohs, MOON-doos OW-tem gow-DEH-beet', gloss: 'that you will weep and lament, but the world will rejoice' },
          { form: 'vos autem contristabimini, sed tristitia vestra vertetur in gaudium', sound: 'vohs OW-tem kon-trees-tah-BEE-mee-nee, sed trees-TEE-tsee-ah VEHS-trah ver-TEH-toor een GOW-dee-oom', gloss: 'but you will be sorrowful, and your sorrow will be turned into joy' },
        ],
      },
      {
        title: 'The words',
        body: 'A woman when she is in labor has sorrow. When she has brought forth the child, she does not remember the distress.',
        lines: [
          { form: 'Mulier cum parit, tristitiam habet, quia venit hora ejus', sound: 'MOO-lee-er koom PAH-reet, trees-TEE-tsee-ahm HAH-bet, KWEE-ah VEH-neet HOH-rah EH-yoos', gloss: 'A woman when she is in labor has sorrow, because her hour has come' },
          { form: 'cum autem pepererit puerum, jam non meminit pressuræ propter gaudium', sound: 'koom OW-tem peh-PEH-reh-reet POO-eh-room, yahm non MEH-mee-neet prehs-SOO-reh PROP-ter GOW-dee-oom', gloss: 'but when she has brought forth the child, she no longer remembers the distress, for joy', note: 'æ is eh.' },
        ],
      },
      {
        title: 'A man is born',
        body: 'The joy is that a man is born into the world. He will see them again, and their heart will rejoice.',
        lines: [
          { form: 'quia natus est homo in mundum', sound: 'KWEE-ah NAH-toos est HOH-moh een MOON-doom', gloss: 'because a man is born into the world', href: '/lexicon/L0037' },
          { form: 'iterum autem videbo vos, et gaudebit cor vestrum', sound: 'EE-teh-room OW-tem vee-DEH-boh vohs, et gow-DEH-beet kor VEHS-troom', gloss: 'but I will see you again, and your heart will rejoice' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Your sorrow will be turned into joy.',
        lines: [
          { form: 'tristitia vestra vertetur in gaudium', sound: 'trees-TEE-tsee-ah VEHS-trah ver-TEH-toor een GOW-dee-oom', gloss: 'your sorrow will be turned into joy' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does tristitia vestra vertetur in gaudium mean?', answer: 'Your sorrow will be turned into joy. vertetur is future.' },
      { prompt: 'What does cum autem pepererit puerum mean?', answer: 'But when she has brought forth the child. pepererit is future perfect.' },
      { prompt: 'How do you say vertetur and pepererit?', answer: 'VER-teh-toor. peh-PEH-reh-reet.' },
    ],
  }
}

function askAndReceive(): CourseLesson {
  return {
    slug: 'ask-and-receive',
    title: 'Ask and receive',
    aim: 'Hear petite, et accipietis as ask, and you shall receive.',
    practices: ['petite, et accipietis, ask, and you shall receive', 'si quid petieritis Patrem in nomine meo, if you ask the Father anything in my name'],
    passage: { reference: 'John 16:23–24', href: john16 },
    status: 'ready',
    notes: [
      {
        title: 'Ask',
        body: 'petite is the command. accipietis is future: you shall receive. petieritis is future perfect: if you have asked the Father anything in his name, he will give it to you. Until now they have asked nothing in his name. Ask, that their joy may be full.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'On that day you will not ask me anything. If you ask the Father anything in my name, he will give it to you.',
        lines: [
          { form: 'Et in illo die me non rogabitis quidquam', sound: 'et een EEL-loh DEE-eh meh non roh-gah-BEE-tees KWEED-kwahm', gloss: 'And on that day you will not ask me anything' },
          { form: 'si quid petieritis Patrem in nomine meo, dabit vobis', sound: 'see kweed peh-tsee-EH-ree-tees PAH-trem een NOH-mee-neh MEH-oh, DAH-beet VOH-bees', gloss: 'if you ask the Father anything in my name, he will give it to you', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'The words',
        body: 'Until now they have asked nothing in his name.',
        lines: [
          { form: 'Usque modo non petistis quidquam in nomine meo', sound: 'OOS-kweh MOH-doh non peh-TEES-tees KWEED-kwahm een NOH-mee-neh MEH-oh', gloss: 'Until now you have asked nothing in my name' },
        ],
      },
      {
        title: 'Ask',
        body: 'The command is petite. The future accipietis is what follows the asking. The purpose is that their joy may be full.',
        lines: [
          { form: 'petite, et accipietis, ut gaudium vestrum sit plenum', sound: 'PEH-tee-teh, et aht-chee-PEE-eh-tees, oot GOW-dee-oom VEHS-troom seet PLEH-noom', gloss: 'ask, and you shall receive, that your joy may be full', note: 'cc before i is t-ch.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Ask, and you shall receive.',
        lines: [
          { form: 'petite, et accipietis', sound: 'PEH-tee-teh, et aht-chee-PEE-eh-tees', gloss: 'ask, and you shall receive' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does petite, et accipietis mean?', answer: 'Ask, and you shall receive. petite is the command, and accipietis is future.' },
      { prompt: 'What does si quid petieritis Patrem in nomine meo mean?', answer: 'If you ask the Father anything in my name. petieritis is future perfect.' },
      { prompt: 'How do you say accipietis and petite?', answer: 'aht-chee-PEE-eh-tees. cc before i is t-ch. PEH-tee-teh.' },
    ],
  }
}

function iCameForth(): CourseLesson {
  return {
    slug: 'i-came-forth',
    title: 'I came forth',
    aim: 'Hear Exivi a Patre as I came forth from the Father.',
    practices: ['Exivi a Patre, I came forth from the Father', 'iterum relinquo mundum, et vado ad Patrem, again I leave the world, and I go to the Father'],
    passage: { reference: 'John 16:25–28', href: john16 },
    status: 'ready',
    notes: [
      {
        title: 'From the Father',
        body: 'a with the ablative is from. He came forth from the Father and came into the world. Again he leaves the world and goes to the Father. The Father himself loves them, because they have loved him and believed that he came forth from God.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The hour comes when he will no longer speak to them in proverbs, but will tell them plainly of the Father.',
        lines: [
          { form: 'Venit hora cum jam non in proverbiis loquar vobis, sed palam de Patre annuntiabo vobis', sound: 'VEH-neet HOH-rah koom yahm non een proh-VER-bee-ees LOH-kwahr VOH-bees, sed PAH-lahm deh PAH-treh ahn-noon-tsee-AH-boh VOH-bees', gloss: 'The hour comes when I will no longer speak to you in proverbs, but will tell you plainly of the Father', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'The words',
        body: 'On that day they will ask in his name. He does not say that he will ask the Father for them. The Father himself loves them.',
        lines: [
          { form: 'in illo die in nomine meo petetis', sound: 'een EEL-loh DEE-eh een NOH-mee-neh MEH-oh PEH-teh-tees', gloss: 'on that day you will ask in my name' },
          { form: 'ipse enim Pater amat vos, quia vos me amastis, et credidistis', sound: 'EEP-seh EH-neem PAH-ter AH-maht vohs, KWEE-ah vohs meh ah-MAHS-tees, et kreh-dee-DEES-tees', gloss: 'for the Father himself loves you, because you have loved me and have believed', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'From the Father',
        body: 'a Patre and a Deo are from the Father and from God. exivi is perfect. He came forth, and he goes back.',
        lines: [
          { form: 'quia ego a Deo exivi', sound: 'KWEE-ah EH-goh ah DEH-oh EK-see-vee', gloss: 'that I came forth from God', href: '/lexicon/L0020' },
          { form: 'Exivi a Patre, et veni in mundum: iterum relinquo mundum, et vado ad Patrem', sound: 'EK-see-vee ah PAH-treh, et VEH-nee een MOON-doom: EE-teh-room reh-LEEN-kwoh MOON-doom, et VAH-doh ahd PAH-trem', gloss: 'I came forth from the Father and came into the world; again I leave the world and go to the Father', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Say it again',
        body: 'I came forth from the Father.',
        lines: [
          { form: 'Exivi a Patre', sound: 'EK-see-vee ah PAH-treh', gloss: 'I came forth from the Father' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Exivi a Patre mean?', answer: 'I came forth from the Father. a takes the ablative.' },
      { prompt: 'What does quia ego a Deo exivi mean?', answer: 'That I came forth from God.' },
      { prompt: 'How do you say exivi and Patre?', answer: 'EK-see-vee. PAH-treh.' },
    ],
  }
}

function iHaveOvercome(): CourseLesson {
  return {
    slug: 'i-have-overcome',
    title: 'I have overcome',
    aim: 'Hear ego vici mundum as I have overcome the world.',
    practices: ['ut in me pacem habeatis, that in me you may have peace', 'ego vici mundum, I have overcome the world'],
    passage: { reference: 'John 16:29–33', href: john16 },
    status: 'ready',
    notes: [
      {
        title: 'I have overcome',
        body: 'vici is perfect. He has overcome the world. He has spoken these things so that in him they may have peace. In the world they will have distress. Be of good courage. They say they believe he came forth from God. The hour comes when they will be scattered and will leave him alone, and yet he is not alone, because the Father is with him.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Now we know that you know all things. By this we believe that you came forth from God.',
        lines: [
          { form: 'nunc scimus quia scis omnia', sound: 'noonk SHEE-moos KWEE-ah shees OM-nee-ah', gloss: 'now we know that you know all things', note: 'sc before i is sh.' },
          { form: 'in hoc credimus quia a Deo existi', sound: 'een hok KREH-dee-moos KWEE-ah ah DEH-oh ek-SEES-tee', gloss: 'by this we believe that you came forth from God', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'The words',
        body: 'Do you now believe? The hour comes when they will be scattered, each to his own, and will leave him alone.',
        lines: [
          { form: 'Modo creditis?', sound: 'MOH-doh KREH-dee-tees?', gloss: 'Do you now believe?' },
          { form: 'ut dispergamini unusquisque in propria, et me solum relinquatis', sound: 'oot dees-per-GAH-mee-nee oo-noos-KWEES-kweh een PROH-pree-ah, et meh SOH-loom reh-leen-KWAH-tees', gloss: 'that you will be scattered, each to his own, and will leave me alone' },
          { form: 'et non sum solus, quia Pater mecum est', sound: 'et non soom SOH-loos, KWEE-ah PAH-ter MEH-koom est', gloss: 'and I am not alone, because the Father is with me', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'I have overcome',
        body: 'pacem is the object of habeatis. The purpose is peace in him. pressuram is what they will have in the world. vici is what he has already done.',
        lines: [
          { form: 'Hæc locutus sum vobis, ut in me pacem habeatis', sound: 'hek loh-KOO-toos soom VOH-bees, oot een meh PAH-chem hah-beh-AH-tees', gloss: 'These things I have spoken to you, that in me you may have peace', href: '/lexicon/L0035' },
          { form: 'In mundo pressuram habebitis: sed confidite, ego vici mundum', sound: 'een MOON-doh prehs-SOO-rahm hah-beh-BEE-tees: sed kon-FEE-dee-teh, EH-goh VEE-chee MOON-doom', gloss: 'In the world you will have distress; but be of good courage, I have overcome the world' },
        ],
      },
      {
        title: 'Say it again',
        body: 'I have overcome the world.',
        lines: [
          { form: 'ego vici mundum', sound: 'EH-goh VEE-chee MOON-doom', gloss: 'I have overcome the world' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ego vici mundum mean?', answer: 'I have overcome the world. vici is perfect.' },
      { prompt: 'What does ut in me pacem habeatis mean?', answer: 'That in me you may have peace.' },
      { prompt: 'How do you say pacem and existi?', answer: 'PAH-chem. c before e is ch. ek-SEES-tee.' },
    ],
  }
}

function thisIsEternalLife(): CourseLesson {
  return {
    slug: 'this-is-eternal-life',
    title: 'This is eternal life',
    aim: 'Hear ut cognoscant te, solum Deum verum as that they may know you, the only true God.',
    practices: ['clarifica Filium tuum, glorify your Son', 'ut cognoscant te, solum Deum verum, that they may know you, the only true God'],
    passage: { reference: 'John 17:1–3', href: john17 },
    status: 'ready',
    notes: [
      {
        title: 'That they may know you',
        body: 'ut cognoscant names what eternal life is: that they may know the only true God, and Jesus Christ whom he has sent. clarifica is the request, and clarificet is the purpose, that the Son may glorify the Father. He has given him power over all flesh.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'He lifted his eyes to heaven and said, Father, the hour has come. Glorify your Son, that your Son may glorify you.',
        lines: [
          { form: 'et sublevatis oculis in cælum, dixit: Pater, venit hora', sound: 'et soob-leh-VAH-tees OH-koo-lees een CHEH-loom, DEEK-seet: PAH-ter, VEH-neet HOH-rah', gloss: 'and lifting his eyes to heaven, he said: Father, the hour has come', note: 'æ is eh.', href: '/lexicon/L0031' },
          { form: 'clarifica Filium tuum, ut Filius tuus clarificet te', sound: 'klah-REE-fee-kah FEE-lee-oom TOO-oom, oot FEE-lee-oos TOO-oos klah-REE-fee-chet teh', gloss: 'glorify your Son, that your Son may glorify you', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'The words',
        body: 'As you have given him power over all flesh, that he may give eternal life to all whom you have given him.',
        lines: [
          { form: 'sicut dedisti ei potestatem omnis carnis', sound: 'SEE-koot deh-DEES-tee EH-ee poh-TEHS-tah-tem OM-nees KAHR-nees', gloss: 'as you have given him power over all flesh', href: '/lexicon/L0002' },
          { form: 'ut omne, quod dedisti ei, det eis vitam æternam', sound: 'oot OM-neh, kwod deh-DEES-tee EH-ee, det EH-ees VEE-tahm eh-TER-nahm', gloss: 'that to all whom you have given him, he may give eternal life', note: 'æ is eh.' },
        ],
      },
      {
        title: 'That they may know you',
        body: 'This is eternal life. The knowing is the life. Deum is the object of cognoscant, and Christum is the one whom he sent.',
        lines: [
          { form: 'Hæc est autem vita æterna: ut cognoscant te, solum Deum verum', sound: 'hek est OW-tem VEE-tah eh-TER-nah: oot koh-NYOHS-kahnt teh, SOH-loom DEH-oom VEH-room', gloss: 'And this is eternal life: that they may know you, the only true God', note: 'gn is ny. æ is eh.', href: '/lexicon/L0020' },
          { form: 'et quem misisti Jesum Christum', sound: 'et kwem mee-SEES-tee YEH-soom KREES-toom', gloss: 'and Jesus Christ whom you have sent', href: '/lexicon/L0021' },
        ],
      },
      {
        title: 'Say it again',
        body: 'That they may know you, the only true God.',
        lines: [
          { form: 'ut cognoscant te, solum Deum verum', sound: 'oot koh-NYOHS-kahnt teh, SOH-loom DEH-oom VEH-room', gloss: 'that they may know you, the only true God' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut cognoscant te, solum Deum verum mean?', answer: 'That they may know you, the only true God.' },
      { prompt: 'What does clarifica Filium tuum mean?', answer: 'Glorify your Son. Filium is the object.' },
      { prompt: 'How do you say cognoscant and cælum?', answer: 'koh-NYOHS-kahnt. gn is ny. CHEH-loom. c before æ is ch.' },
    ],
  }
}

function glorifyMe(): CourseLesson {
  return {
    slug: 'glorify-me',
    title: 'Glorify me',
    aim: 'Hear clarifica me tu, Pater as glorify me, Father.',
    practices: ['opus consummavi, I have finished the work', 'clarifica me tu, Pater, glorify me, Father'],
    passage: { reference: 'John 17:4–5', href: john17 },
    status: 'ready',
    notes: [
      {
        title: 'Glorify me',
        body: 'clarifica is the request again. He has glorified the Father on the earth. He has finished the work which the Father gave him to do. Now he asks to be glorified with the glory he had with the Father before the world was. esset is subjunctive after priusquam.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'I have glorified you on the earth. I have finished the work which you gave me to do.',
        lines: [
          { form: 'Ego te clarificavi super terram', sound: 'EH-goh teh klah-ree-FEE-kah-vee SOO-per TER-rahm', gloss: 'I have glorified you on the earth' },
          { form: 'opus consummavi, quod dedisti mihi ut faciam', sound: 'OH-poos kon-SOOM-mah-vee, kwod deh-DEES-tee MEE-hee oot FAH-chee-ahm', gloss: 'I have finished the work which you gave me to do' },
        ],
      },
      {
        title: 'The words',
        body: 'And now glorify me, Father, with yourself, with the glory which I had with you before the world was.',
        lines: [
          { form: 'et nunc clarifica me tu, Pater, apud temetipsum', sound: 'et noonk klah-REE-fee-kah meh too, PAH-ter, AH-pood teh-meh-TEEP-soom', gloss: 'and now glorify me, Father, with yourself', href: '/lexicon/L0031' },
          { form: 'claritate quam habui, priusquam mundus esset, apud te', sound: 'klah-REE-tah-teh kwahm HAH-boo-ee, pree-OOS-kwahm MOON-doos EHS-set, AH-pood teh', gloss: 'with the glory which I had with you before the world was' },
        ],
      },
      {
        title: 'Before the world was',
        body: 'priusquam with esset looks to the time before the world existed. The glory is the one he had then, with the Father.',
        lines: [
          { form: 'priusquam mundus esset', sound: 'pree-OOS-kwahm MOON-doos EHS-set', gloss: 'before the world was' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Glorify me, Father.',
        lines: [
          { form: 'clarifica me tu, Pater', sound: 'klah-REE-fee-kah meh too, PAH-ter', gloss: 'glorify me, Father' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does clarifica me tu, Pater mean?', answer: 'Glorify me, Father.' },
      { prompt: 'What does priusquam mundus esset mean?', answer: 'Before the world was. esset is subjunctive.' },
      { prompt: 'How do you say clarificavi and consummavi?', answer: 'klah-ree-FEE-kah-vee. kon-SOOM-mah-vee.' },
    ],
  }
}

function iManifestedYourName(): CourseLesson {
  return {
    slug: 'i-manifested-your-name',
    title: 'I manifested your name',
    aim: 'Hear Manifestavi nomen tuum hominibus as I have manifested your name to the men.',
    practices: ['Manifestavi nomen tuum hominibus, I have manifested your name to the men', 'et sermonem tuum servaverunt, and they have kept your word'],
    passage: { reference: 'John 17:6–8', href: john17 },
    status: 'ready',
    notes: [
      {
        title: 'Your name',
        body: 'hominibus is dative, to the men. He has manifested the Father name to the men whom the Father gave him out of the world. They have kept his word. They have known that he came forth from the Father, and they have believed that the Father sent him.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'I have manifested your name to the men whom you gave me out of the world. They were yours, and you gave them to me, and they have kept your word.',
        lines: [
          { form: 'Manifestavi nomen tuum hominibus, quos dedisti mihi de mundo', sound: 'mah-nee-FEHS-tah-vee NOH-men TOO-oom hoh-MEE-nee-boos, kwohs deh-DEES-tee MEE-hee deh MOON-doh', gloss: 'I have manifested your name to the men whom you gave me out of the world' },
          { form: 'tui erant, et mihi eos dedisti: et sermonem tuum servaverunt', sound: 'TOO-ee EH-rahnt, et MEE-hee EH-ohs deh-DEES-tee: et SER-moh-nem TOO-oom ser-vah-VEH-roont', gloss: 'they were yours, and you gave them to me, and they have kept your word', href: '/lexicon/L0039' },
        ],
      },
      {
        title: 'The words',
        body: 'Now they have known that all things which you have given me are from you.',
        lines: [
          { form: 'Nunc cognoverunt quia omnia quæ dedisti mihi, abs te sunt', sound: 'noonk koh-nyoh-VEH-roont KWEE-ah OM-nee-ah kweh deh-DEES-tee MEE-hee, ahbs teh soont', gloss: 'Now they have known that all things which you have given me are from you', note: 'gn is ny. æ is eh.' },
        ],
      },
      {
        title: 'From you',
        body: 'a te is from you. He gave them the words. They received them, and they knew truly that he came forth from the Father.',
        lines: [
          { form: 'quia verba quæ dedisti mihi, dedi eis', sound: 'KWEE-ah VER-bah kweh deh-DEES-tee MEE-hee, DEH-dee EH-ees', gloss: 'because the words which you gave me I have given to them', note: 'æ is eh.' },
          { form: 'et ipsi acceperunt, et cognoverunt vere quia a te exivi', sound: 'et EEP-see aht-cheh-PEH-roont, et koh-nyoh-VEH-roont VEH-reh KWEE-ah ah teh EK-see-vee', gloss: 'and they have received them, and have known truly that I came forth from you', note: 'cc before e is t-ch. gn is ny.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'They have believed that you sent me.',
        lines: [
          { form: 'et crediderunt quia tu me misisti', sound: 'et kreh-dee-DEH-roont KWEE-ah too meh mee-SEES-tee', gloss: 'and they have believed that you sent me' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Manifestavi nomen tuum hominibus mean?', answer: 'I have manifested your name to the men. hominibus is dative.' },
      { prompt: 'What does quia a te exivi mean?', answer: 'That I came forth from you.' },
      { prompt: 'How do you say acceperunt and sermonem?', answer: 'aht-cheh-PEH-roont. cc before e is t-ch. SER-moh-nem.' },
    ],
  }
}

function holyFather(): CourseLesson {
  return {
    slug: 'holy-father',
    title: 'Holy Father',
    aim: 'Hear Pater sancte, serva eos as Holy Father, keep them.',
    practices: ['Pater sancte, serva eos in nomine tuo, Holy Father, keep them in your name', 'ut sint unum, sicut et nos, that they may be one, as we also are'],
    passage: { reference: 'John 17:9–11', href: john17 },
    status: 'ready',
    notes: [
      {
        title: 'Keep them',
        body: 'sancte is the vocative, Holy Father. serva is the request: keep them in your name. ut sint unum is the purpose, that they may be one, as we also are. He asks for them, not for the world. He is no longer in the world, and he comes to the Father.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'I ask for them. I do not ask for the world, but for those whom you have given me, because they are yours.',
        lines: [
          { form: 'Ego pro eis rogo; non pro mundo rogo, sed pro his quos dedisti mihi: quia tui sunt', sound: 'EH-goh proh EH-ees ROH-goh; non proh MOON-doh ROH-goh, sed proh ees kwohs deh-DEES-tee MEE-hee: KWEE-ah TOO-ee soont', gloss: 'I ask for them; I do not ask for the world, but for those whom you have given me, because they are yours' },
        ],
      },
      {
        title: 'The words',
        body: 'All that is mine is yours, and yours is mine, and I am glorified in them. He is no longer in the world. They are in the world.',
        lines: [
          { form: 'et mea omnia tua sunt, et tua mea sunt: et clarificatus sum in eis', sound: 'et MEH-ah OM-nee-ah TOO-ah soont, et TOO-ah MEH-ah soont: et klah-ree-fee-KAH-toos soom een EH-ees', gloss: 'and all mine are yours, and yours are mine, and I am glorified in them' },
          { form: 'Et jam non sum in mundo, et hi in mundo sunt, et ego ad te venio', sound: 'et yahm non soom een MOON-doh, et hee een MOON-doh soont, et EH-goh ahd teh VEH-nee-oh', gloss: 'And now I am not in the world, and these are in the world, and I come to you' },
        ],
      },
      {
        title: 'Keep them',
        body: 'The vocative sancte addresses the Father. The keeping is so that they may be one.',
        lines: [
          { form: 'Pater sancte, serva eos in nomine tuo, quos dedisti mihi', sound: 'PAH-ter SAHNK-teh, SER-vah EH-ohs een NOH-mee-neh TOO-oh, kwohs deh-DEES-tee MEE-hee', gloss: 'Holy Father, keep them in your name, whom you have given me', href: '/lexicon/L0031' },
          { form: 'ut sint unum, sicut et nos', sound: 'oot seent OO-noom, SEE-koot et nohs', gloss: 'that they may be one, as we also are' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Holy Father, keep them.',
        lines: [
          { form: 'Pater sancte, serva eos in nomine tuo', sound: 'PAH-ter SAHNK-teh, SER-vah EH-ohs een NOH-mee-neh TOO-oh', gloss: 'Holy Father, keep them in your name' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Pater sancte, serva eos in nomine tuo mean?', answer: 'Holy Father, keep them in your name. sancte is vocative.' },
      { prompt: 'What does ut sint unum, sicut et nos mean?', answer: 'That they may be one, as we also are.' },
      { prompt: 'How do you say sancte?', answer: 'SAHNK-teh.' },
    ],
  }
}

function theSonOfPerdition(): CourseLesson {
  return {
    slug: 'the-son-of-perdition',
    title: 'The son of perdition',
    aim: 'Hear nisi filius perditionis as except the son of perdition.',
    practices: ['nemo ex eis periit, nisi filius perditionis, none of them perished, except the son of perdition', 'ut Scriptura impleatur, that the Scripture may be fulfilled'],
    passage: { reference: 'John 17:12–13', href: john17 },
    status: 'ready',
    notes: [
      {
        title: 'Except the son of perdition',
        body: 'nisi marks the one exception. None of them perished except the son of perdition, so that the Scripture may be fulfilled. While he was with them he kept them in the Father name. He speaks these things in the world so that they may have his joy filled in themselves.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'While I was with them, I kept them in your name. Those whom you gave me I have guarded.',
        lines: [
          { form: 'Cum essem cum eis, ego servabam eos in nomine tuo', sound: 'koom EHS-sem koom EH-ees, EH-goh ser-VAH-bahm EH-ohs een NOH-mee-neh TOO-oh', gloss: 'While I was with them, I kept them in your name' },
          { form: 'Quos dedisti mihi, custodivi', sound: 'kwohs deh-DEES-tee MEE-hee, koos-TOH-dee-vee', gloss: 'Those whom you gave me I have guarded' },
        ],
      },
      {
        title: 'The words',
        body: 'None of them perished, except the son of perdition.',
        lines: [
          { form: 'et nemo ex eis periit, nisi filius perditionis', sound: 'et NEH-moh eks EH-ees PEH-ree-eet, NEE-see FEE-lee-oos per-dee-tsee-OH-nees', gloss: 'and none of them perished, except the son of perdition', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'That the Scripture may be fulfilled',
        body: 'ut impleatur names why the exception stands in the prayer. He speaks in the world so that they may have his joy.',
        lines: [
          { form: 'ut Scriptura impleatur', sound: 'oot skreep-TOO-rah eem-pleh-AH-toor', gloss: 'that the Scripture may be fulfilled', note: 'sc before r is skr.' },
          { form: 'et hæc loquor in mundo, ut habeant gaudium meum impletum in semetipsis', sound: 'et hek LOH-kwor een MOON-doh, oot HAH-beh-ahnt GOW-dee-oom MEH-oom EEM-pleh-toom een seh-meh-TEEP-sees', gloss: 'and these things I speak in the world, that they may have my joy filled in themselves' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Except the son of perdition.',
        lines: [
          { form: 'nisi filius perditionis', sound: 'NEE-see FEE-lee-oos per-dee-tsee-OH-nees', gloss: 'except the son of perdition' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does nemo ex eis periit, nisi filius perditionis mean?', answer: 'None of them perished, except the son of perdition.' },
      { prompt: 'What does ut Scriptura impleatur mean?', answer: 'That the Scripture may be fulfilled.' },
      { prompt: 'How do you say filius and Scriptura?', answer: 'FEE-lee-oos. skreep-TOO-rah. sc before r is skr.' },
    ],
  }
}

function notOfTheWorld(): CourseLesson {
  return {
    slug: 'not-of-the-world',
    title: 'Not of the world',
    aim: 'Hear quia non sunt de mundo as because they are not of the world.',
    practices: ['quia non sunt de mundo, because they are not of the world', 'ut serves eos a malo, that you keep them from the evil one'],
    passage: { reference: 'John 17:14–16', href: john17 },
    status: 'ready',
    notes: [
      {
        title: 'Not of the world',
        body: 'de mundo is of the world. They are not of the world, as he is not of the world. He has given them the Father word, and the world has hated them. He does not ask that the Father take them out of the world, but that he keep them from the evil one.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'I have given them your word, and the world has hated them, because they are not of the world, as I also am not of the world.',
        lines: [
          { form: 'Ego dedi eis sermonem tuum, et mundus eos odio habuit', sound: 'EH-goh DEH-dee EH-ees SER-moh-nem TOO-oom, et MOON-doos EH-ohs OH-dee-oh hah-BOO-eet', gloss: 'I have given them your word, and the world has hated them', href: '/lexicon/L0039' },
          { form: 'quia non sunt de mundo, sicut et ego non sum de mundo', sound: 'KWEE-ah non soont deh MOON-doh, SEE-koot et EH-goh non soom deh MOON-doh', gloss: 'because they are not of the world, as I also am not of the world' },
        ],
      },
      {
        title: 'The words',
        body: 'He does not ask that they be taken out of the world. He asks that they be kept from the evil one.',
        lines: [
          { form: 'Non rogo ut tollas eos de mundo, sed ut serves eos a malo', sound: 'non ROH-goh oot TOL-lahs EH-ohs deh MOON-doh, sed oot SER-vehs EH-ohs ah MAH-loh', gloss: 'I do not ask that you take them out of the world, but that you keep them from the evil one' },
        ],
      },
      {
        title: 'Not of the world',
        body: 'The same line is said again. They are not of the world, as he is not of the world.',
        lines: [
          { form: 'De mundo non sunt, sicut et ego non sum de mundo', sound: 'deh MOON-doh non soont, SEE-koot et EH-goh non soom deh MOON-doh', gloss: 'They are not of the world, as I also am not of the world' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Keep them from the evil one.',
        lines: [
          { form: 'ut serves eos a malo', sound: 'oot SER-vehs EH-ohs ah MAH-loh', gloss: 'that you keep them from the evil one' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quia non sunt de mundo mean?', answer: 'Because they are not of the world.' },
      { prompt: 'What does ut serves eos a malo mean?', answer: 'That you keep them from the evil one.' },
      { prompt: 'How do you say sermonem and odio?', answer: 'SER-moh-nem. OH-dee-oh.' },
    ],
  }
}

function sanctifyThem(): CourseLesson {
  return {
    slug: 'sanctify-them',
    title: 'Sanctify them',
    aim: 'Hear Sanctifica eos in veritate as Sanctify them in the truth.',
    practices: ['Sanctifica eos in veritate, Sanctify them in the truth', 'Sermo tuus veritas est, Your word is truth'],
    passage: { reference: 'John 17:17–19', href: john17 },
    status: 'ready',
    notes: [
      {
        title: 'In the truth',
        body: 'veritate is ablative with in. Sanctify them in the truth. The Father word is truth. As the Father sent him into the world, he has sent them into the world. For them he sanctifies himself, that they also may be sanctified in the truth.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Sanctify them in the truth. Your word is truth.',
        lines: [
          { form: 'Sanctifica eos in veritate', sound: 'sahnk-TEE-fee-kah EH-ohs een veh-REE-tah-teh', gloss: 'Sanctify them in the truth', href: '/lexicon/L0018' },
          { form: 'Sermo tuus veritas est', sound: 'SER-moh TOO-oos VEH-ree-tahs est', gloss: 'Your word is truth', href: '/lexicon/L0039' },
        ],
      },
      {
        title: 'The words',
        body: 'As you sent me into the world, I also have sent them into the world.',
        lines: [
          { form: 'Sicut tu me misisti in mundum, et ego misi eos in mundum', sound: 'SEE-koot too meh mee-SEES-tee een MOON-doom, et EH-goh MEE-see EH-ohs een MOON-doom', gloss: 'As you sent me into the world, I also have sent them into the world' },
        ],
      },
      {
        title: 'In the truth',
        body: 'He sanctifies himself for them. The purpose is that they also may be sanctified in the truth.',
        lines: [
          { form: 'et pro eis ego sanctifico meipsum', sound: 'et proh EH-ees EH-goh sahnk-TEE-fee-koh meh-EEP-soom', gloss: 'and for them I sanctify myself' },
          { form: 'ut sint et ipsi sanctificati in veritate', sound: 'oot seent et EEP-see sahnk-tee-fee-KAH-tee een veh-REE-tah-teh', gloss: 'that they also may be sanctified in the truth', href: '/lexicon/L0018' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Your word is truth.',
        lines: [
          { form: 'Sermo tuus veritas est', sound: 'SER-moh TOO-oos VEH-ree-tahs est', gloss: 'Your word is truth' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Sanctifica eos in veritate mean?', answer: 'Sanctify them in the truth. veritate is ablative.' },
      { prompt: 'What does Sermo tuus veritas est mean?', answer: 'Your word is truth.' },
      { prompt: 'How do you say veritate and veritas?', answer: 'veh-REE-tah-teh. VEH-ree-tahs.' },
    ],
  }
}

function thatTheyMayBeOne(): CourseLesson {
  return {
    slug: 'that-they-may-be-one',
    title: 'That they may be one',
    aim: 'Hear ut omnes unum sint as that all may be one.',
    practices: ['per verbum eorum, through their word', 'ut omnes unum sint, that all may be one'],
    passage: { reference: 'John 17:20–23', href: john17 },
    status: 'ready',
    notes: [
      {
        title: 'That all may be one',
        body: 'unum sint is that they may be one. He asks not only for these, but also for those who will believe through their word. The oneness is as the Father is in him and he in the Father, so that the world may believe that the Father sent him.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'I ask not for these only, but also for those who will believe in me through their word.',
        lines: [
          { form: 'Non pro eis autem rogo tantum, sed et pro eis qui credituri sunt per verbum eorum in me', sound: 'non proh EH-ees OW-tem ROH-goh TAHN-toom, sed et proh EH-ees kwee kreh-DEE-too-ree soont per VER-boom eh-OH-room een meh', gloss: 'I ask not for these only, but also for those who will believe in me through their word', href: '/lexicon/L0001' },
        ],
      },
      {
        title: 'The words',
        body: 'That all may be one, as you, Father, are in me, and I in you, that they also may be one in us.',
        lines: [
          { form: 'ut omnes unum sint, sicut tu Pater in me, et ego in te', sound: 'oot OM-nehs OO-noom seent, SEE-koot too PAH-ter een meh, et EH-goh een teh', gloss: 'that all may be one, as you, Father, are in me, and I in you', href: '/lexicon/L0031' },
          { form: 'ut et ipsi in nobis unum sint: ut credat mundus, quia tu me misisti', sound: 'oot et EEP-see een NOH-bees OO-noom seent: oot KREH-daht MOON-doos, KWEE-ah too meh mee-SEES-tee', gloss: 'that they also may be one in us, that the world may believe that you sent me' },
        ],
      },
      {
        title: 'One, as we are one',
        body: 'The glory he has given them is for this oneness. He in them, and the Father in him, that they may be made perfect in one.',
        lines: [
          { form: 'ut sint unum, sicut et nos unum sumus', sound: 'oot seent OO-noom, SEE-koot et nohs OO-noom SOO-moos', gloss: 'that they may be one, as we also are one' },
          { form: 'ut sint consummati in unum', sound: 'oot seent kon-soom-MAH-tee een OO-noom', gloss: 'that they may be made perfect in one' },
        ],
      },
      {
        title: 'Say it again',
        body: 'That all may be one.',
        lines: [
          { form: 'ut omnes unum sint', sound: 'oot OM-nehs OO-noom seent', gloss: 'that all may be one' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut omnes unum sint mean?', answer: 'That all may be one.' },
      { prompt: 'What does per verbum eorum mean?', answer: 'Through their word.' },
      { prompt: 'How do you say verbum?', answer: 'VER-boom.' },
    ],
  }
}

function righteousFather(): CourseLesson {
  return {
    slug: 'righteous-father',
    title: 'Righteous Father',
    aim: 'Hear ut dilectio, qua dilexisti me, in ipsis sit as that the love with which you have loved me may be in them.',
    practices: ['Pater juste, righteous Father', 'ut dilectio in ipsis sit, that the love may be in them'],
    passage: { reference: 'John 17:24–26', href: john17 },
    status: 'ready',
    notes: [
      {
        title: 'The love in them',
        body: 'juste is vocative, righteous Father. He wills that those whom the Father has given him may be with him where he is, that they may see his glory. The world has not known the Father. He has known him. He has made the Father name known, and he will make it known, so that the love with which the Father has loved him may be in them.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Father, I will that where I am, they also may be with me, that they may see my glory, because you loved me before the foundation of the world.',
        lines: [
          { form: 'Pater, quos dedisti mihi, volo ut ubi sum ego, et illi sint mecum', sound: 'PAH-ter, kwohs deh-DEES-tee MEE-hee, VOH-loh oot OO-bee soom EH-goh, et EEL-lee seent MEH-koom', gloss: 'Father, I will that those whom you have given me may be with me where I am', href: '/lexicon/L0031' },
          { form: 'ut videant claritatem meam, quam dedisti mihi', sound: 'oot VEE-deh-ahnt klah-REE-tah-tem MEH-ahm, kwahm deh-DEES-tee MEE-hee', gloss: 'that they may see my glory, which you have given me' },
          { form: 'quia dilexisti me ante constitutionem mundi', sound: 'KWEE-ah dee-lek-SEES-tee meh AHN-teh kons-tee-too-tsee-OH-nem MOON-dee', gloss: 'because you loved me before the foundation of the world' },
        ],
      },
      {
        title: 'The words',
        body: 'Righteous Father, the world has not known you. I have known you, and these have known that you sent me.',
        lines: [
          { form: 'Pater juste, mundus te non cognovit', sound: 'PAH-ter YOOS-teh, MOON-doos teh non koh-NYOH-veet', gloss: 'Righteous Father, the world has not known you', note: 'gn is ny.', href: '/lexicon/L0031' },
          { form: 'ego autem te cognovi: et hi cognoverunt, quia tu me misisti', sound: 'EH-goh OW-tem teh KOH-nyoh-vee: et hee koh-nyoh-VEH-roont, KWEE-ah too meh mee-SEES-tee', gloss: 'but I have known you, and these have known that you sent me', note: 'gn is ny.' },
        ],
      },
      {
        title: 'The love in them',
        body: 'dilectio is the love with which the Father loved him. The purpose is that this love may be in them, and he in them.',
        lines: [
          { form: 'et notum faciam: ut dilectio, qua dilexisti me, in ipsis sit, et ego in ipsis', sound: 'et NOH-toom FAH-chee-ahm: oot dee-LEK-tsee-oh, kwah dee-lek-SEES-tee meh, een EEP-sees seet, et EH-goh een EEP-sees', gloss: 'and I will make it known, that the love with which you have loved me may be in them, and I in them', note: 'ti before a vowel is ts.', href: '/lexicon/L0030' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Righteous Father.',
        lines: [
          { form: 'Pater juste', sound: 'PAH-ter YOOS-teh', gloss: 'Righteous Father' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut dilectio, qua dilexisti me, in ipsis sit mean?', answer: 'That the love with which you have loved me may be in them.' },
      { prompt: 'What does Pater juste mean?', answer: 'Righteous Father. juste is vocative.' },
      { prompt: 'How do you say dilectio and cognovit?', answer: 'dee-LEK-tsee-oh. ti before a vowel is ts. koh-NYOH-veet. gn is ny.' },
    ],
  }
}

function acrossTheBrook(): CourseLesson {
  return {
    slug: 'across-the-brook',
    title: 'Across the brook',
    aim: 'Hear trans torrentem Cedron as across the brook Cedron.',
    practices: ['trans torrentem Cedron, across the brook Cedron', 'Sciebat autem et Judas locum, Judas also knew the place'],
    passage: { reference: 'John 18:1–3', href: john18 },
    status: 'ready',
    notes: [
      {
        title: 'Across',
        body: 'trans takes the accusative torrentem. He went out with his disciples across the brook Cedron, where there was a garden. Judas also knew the place, because Jesus had often met there with his disciples. Judas came there with a cohort, and attendants, with lanterns and torches and weapons.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When he had said these things, he went out with his disciples across the brook Cedron, where there was a garden.',
        lines: [
          { form: 'egressus est cum discipulis suis trans torrentem Cedron, ubi erat hortus', sound: 'eh-GREHS-soos est koom dee-SHEE-poo-lees SOO-ees trahns tor-REN-tem CHEH-dron, OO-bee EH-raht HOR-toos', gloss: 'he went out with his disciples across the brook Cedron, where there was a garden', note: 'sc before i is sh.' },
          { form: 'in quem introivit ipse, et discipuli ejus', sound: 'een kwem een-troh-EE-veet EEP-seh, et dee-SHEE-poo-lee EH-yoos', gloss: 'into which he entered, and his disciples', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'Judas, who was betraying him, also knew the place.',
        lines: [
          { form: 'Sciebat autem et Judas, qui tradebat eum, locum', sound: 'shee-EH-baht OW-tem et YOO-dahs, kwee trah-DEH-baht EH-oom, LOH-koom', gloss: 'Judas, who was betraying him, also knew the place', note: 'sc before i is sh.' },
          { form: 'quia frequenter Jesus convenerat illuc cum discipulis suis', sound: 'KWEE-ah freh-KWEN-ter YEH-soos kon-veh-NEH-raht EEL-look koom dee-SHEE-poo-lees SOO-ees', gloss: 'because Jesus had often met there with his disciples', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'Across',
        body: 'He came there with the cohort and the attendants from the chief priests and the Pharisees.',
        lines: [
          { form: 'Judas ergo cum accepisset cohortem, et a pontificibus et pharisæis ministros, venit illuc cum laternis, et facibus, et armis', sound: 'YOO-dahs ER-goh koom aht-cheh-PEES-set koh-HOR-tem, et ah pon-tee-FEE-chee-boos et fah-ree-SEH-ees mee-NEES-trohs, VEH-neet EEL-look koom lah-TER-nees, et FAH-chee-boos, et AHR-mees', gloss: 'So Judas, when he had received the cohort and attendants from the chief priests and the Pharisees, came there with lanterns and torches and weapons', note: 'cc before e is t-ch. æ is eh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Across the brook Cedron.',
        lines: [
          { form: 'trans torrentem Cedron', sound: 'trahns tor-REN-tem CHEH-dron', gloss: 'across the brook Cedron' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does trans torrentem Cedron mean?', answer: 'Across the brook Cedron. trans takes the accusative.' },
      { prompt: 'What does Sciebat autem et Judas locum mean?', answer: 'Judas also knew the place. sciebat is imperfect.' },
      { prompt: 'How do you say sciebat and discipulis?', answer: 'shee-EH-baht. sc before i is sh. dee-SHEE-poo-lees.' },
    ],
  }
}

function iAmHe(): CourseLesson {
  return {
    slug: 'i-am-he',
    title: 'I am he',
    aim: 'Hear Ego sum as I am he.',
    practices: ['Quem quæritis?, Whom do you seek?', 'Ego sum, I am he'],
    passage: { reference: 'John 18:4–6', href: john18 },
    status: 'ready',
    notes: [
      {
        title: 'I am he',
        body: 'Ego sum is the answer to Whom do you seek? They answered, Jesus of Nazareth. When he said to them, I am he, they went backward and fell to the ground. He knew all things that were coming upon him, and he went forward.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Jesus, knowing all things that were coming upon him, went forward and said, Whom do you seek?',
        lines: [
          { form: 'Jesus itaque sciens omnia quæ ventura erant super eum, processit', sound: 'YEH-soos EE-tah-kweh SHEE-ens OM-nee-ah kweh ven-TOO-rah EH-rahnt SOO-per EH-oom, proh-CHEHS-seet', gloss: 'Jesus therefore, knowing all things that were coming upon him, went forward', note: 'sc before i is sh. æ is eh.' },
          { form: 'et dixit eis: Quem quæritis?', sound: 'et DEEK-seet EH-ees: kwem KWEH-ree-tees?', gloss: 'and said to them: Whom do you seek?', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'They answered, Jesus of Nazareth. Jesus says to them, I am he. Judas, who was betraying him, was standing with them.',
        lines: [
          { form: 'Responderunt ei: Jesum Nazarenum', sound: 'rehs-pon-DEH-roont EH-ee: YEH-soom nah-dzah-REH-noom', gloss: 'They answered him: Jesus of Nazareth' },
          { form: 'Dicit eis Jesus: Ego sum', sound: 'DEE-cheet EH-ees YEH-soos: EH-goh soom', gloss: 'Jesus says to them: I am he' },
        ],
      },
      {
        title: 'I am he',
        body: 'When he said, I am he, they went backward and fell to the ground.',
        lines: [
          { form: 'Ut ergo dixit eis: Ego sum: abierunt retrorsum, et ceciderunt in terram', sound: 'oot ER-goh DEEK-seet EH-ees: EH-goh soom: ah-bee-EH-roont reh-TROR-soom, et cheh-chee-DEH-roont een TER-rahm', gloss: 'When therefore he said to them, I am he, they went backward and fell to the ground' },
        ],
      },
      {
        title: 'Say it again',
        body: 'I am he.',
        lines: [
          { form: 'Ego sum', sound: 'EH-goh soom', gloss: 'I am he' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Ego sum mean here?', answer: 'I am he. It answers Quem quæritis?' },
      { prompt: 'What does abierunt retrorsum, et ceciderunt in terram mean?', answer: 'They went backward and fell to the ground.' },
      { prompt: 'How do you say quæritis and sciens?', answer: 'KWEH-ree-tees. æ is eh. SHEE-ens. sc before i is sh.' },
    ],
  }
}

function letTheseGo(): CourseLesson {
  return {
    slug: 'let-these-go',
    title: 'Let these go',
    aim: 'Hear sinite hos abire as let these go.',
    practices: ['si ergo me quæritis, sinite hos abire, if therefore you seek me, let these go', 'Ut impleretur sermo, that the word might be fulfilled'],
    passage: { reference: 'John 18:7–9', href: john18 },
    status: 'ready',
    notes: [
      {
        title: 'Let these go',
        body: 'sinite is the command, and abire is the infinitive: allow these to go away. If they seek him, the others are to go. This was so that the word might be fulfilled which he said: Of those whom you gave me, I have lost none.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Again he asked them, Whom do you seek? They said, Jesus of Nazareth.',
        lines: [
          { form: 'Iterum ergo interrogavit eos: Quem quæritis?', sound: 'EE-teh-room ER-goh een-ter-roh-GAH-veet EH-ohs: kwem KWEH-ree-tees?', gloss: 'Again therefore he asked them: Whom do you seek?', note: 'æ is eh.' },
          { form: 'Illi autem dixerunt: Jesum Nazarenum', sound: 'EEL-lee OW-tem deek-SEH-roont: YEH-soom nah-dzah-REH-noom', gloss: 'And they said: Jesus of Nazareth' },
        ],
      },
      {
        title: 'The words',
        body: 'I have told you that I am he. If therefore you seek me, let these go.',
        lines: [
          { form: 'Dixi vobis, quia ego sum', sound: 'DEEK-see VOH-bees, KWEE-ah EH-goh soom', gloss: 'I have told you that I am he' },
          { form: 'si ergo me quæritis, sinite hos abire', sound: 'see ER-goh meh KWEH-ree-tees, SEE-nee-teh hohs ah-BEE-reh', gloss: 'if therefore you seek me, let these go', note: 'æ is eh.' },
        ],
      },
      {
        title: 'That the word might be fulfilled',
        body: 'ut impleretur names the purpose of the letting go, as the Gospel sets it. The word is the one he had spoken.',
        lines: [
          { form: 'Ut impleretur sermo, quem dixit', sound: 'oot eem-pleh-REH-toor SER-moh, kwem DEEK-seet', gloss: 'That the word might be fulfilled which he said', href: '/lexicon/L0039' },
          { form: 'Quia quos dedisti mihi, non perdidi ex eis quemquam', sound: 'KWEE-ah kwohs deh-DEES-tee MEE-hee, non PER-dee-dee eks EH-ees KWEM-kwahm', gloss: 'Of those whom you gave me, I have lost none' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Let these go.',
        lines: [
          { form: 'sinite hos abire', sound: 'SEE-nee-teh hohs ah-BEE-reh', gloss: 'let these go' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does sinite hos abire mean?', answer: 'Let these go. sinite is the command, and abire is the infinitive.' },
      { prompt: 'What does Ut impleretur sermo mean?', answer: 'That the word might be fulfilled.' },
      { prompt: 'How do you say quæritis?', answer: 'KWEH-ree-tees. æ is eh.' },
    ],
  }
}

function theCup(): CourseLesson {
  return {
    slug: 'the-cup',
    title: 'The cup',
    aim: 'Hear Calicem, quem dedit mihi Pater, non bibam illum? as The cup which the Father has given me, shall I not drink it?',
    practices: ['Mitte gladium tuum in vaginam, Put your sword into the sheath', 'non bibam illum?, shall I not drink it?'],
    passage: { reference: 'John 18:10–11', href: john18 },
    status: 'ready',
    notes: [
      {
        title: 'The cup',
        body: 'non bibam illum is a question. The cup which the Father has given him, shall he not drink it? Peter had drawn a sword and struck the servant of the high priest and cut off his right ear. The servant name was Malchus. Jesus tells Peter to put the sword into the sheath.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Simon Peter, having a sword, drew it, and struck the high priest servant, and cut off his right ear.',
        lines: [
          { form: 'Simon ergo Petrus habens gladium eduxit eum', sound: 'SEE-mon ER-goh PEH-troos HAH-bens GLAH-dee-oom eh-DOOK-seet EH-oom', gloss: 'Simon Peter therefore, having a sword, drew it' },
          { form: 'et percussit pontificis servum, et abscidit auriculam ejus dexteram', sound: 'et per-KOOS-seet pon-TEE-fee-chees SER-voom, et AHB-shee-deet ow-REE-koo-lahm EH-yoos deks-TEH-rahm', gloss: 'and struck the high priest servant, and cut off his right ear' },
        ],
      },
      {
        title: 'The words',
        body: 'The servant name was Malchus. Put your sword into the sheath.',
        lines: [
          { form: 'Erat autem nomen servo Malchus', sound: 'EH-raht OW-tem NOH-men SER-voh MAHL-koos', gloss: 'And the name of the servant was Malchus' },
          { form: 'Mitte gladium tuum in vaginam', sound: 'MEET-teh GLAH-dee-oom TOO-oom een VAH-jee-nahm', gloss: 'Put your sword into the sheath' },
        ],
      },
      {
        title: 'The cup',
        body: 'The question looks for the drinking. The cup is the one the Father gave him.',
        lines: [
          { form: 'Calicem, quem dedit mihi Pater, non bibam illum?', sound: 'KAH-lee-chem, kwem DEH-deet MEE-hee PAH-ter, non BEE-bahm EEL-loom?', gloss: 'The cup which the Father has given me, shall I not drink it?', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Shall I not drink it?',
        lines: [
          { form: 'non bibam illum?', sound: 'non BEE-bahm EEL-loom?', gloss: 'shall I not drink it?' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Calicem, quem dedit mihi Pater, non bibam illum? mean?', answer: 'The cup which the Father has given me, shall I not drink it?' },
      { prompt: 'What does Mitte gladium tuum in vaginam mean?', answer: 'Put your sword into the sheath.' },
      { prompt: 'How do you say Pater and bibam?', answer: 'PAH-ter. BEE-bahm.' },
    ],
  }
}

function oneManDie(): CourseLesson {
  return {
    slug: 'one-man-die',
    title: 'One man should die',
    aim: 'Hear expedit unum hominem mori pro populo as it is expedient that one man die for the people.',
    practices: ['expedit unum hominem mori pro populo, it is expedient that one man die for the people', 'et ligaverunt eum, and they bound him'],
    passage: { reference: 'John 18:12–14', href: john18 },
    status: 'ready',
    notes: [
      {
        title: 'That one man die',
        body: 'expedit takes the accusative hominem and the infinitive mori. It is expedient that one man die for the people. That was the counsel Caiaphas had given. The cohort and the tribune and the attendants of the Jews seized Jesus and bound him, and led him first to Annas.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The cohort, and the tribune, and the attendants of the Jews seized Jesus and bound him.',
        lines: [
          { form: 'Cohors ergo, et tribunus, et ministri Judæorum comprehenderunt Jesum, et ligaverunt eum', sound: 'KOH-hors ER-goh, et TREE-boo-noos, et mee-NEES-tree yoo-deh-OH-room kom-preh-hen-DEH-roont YEH-soom, et lee-gah-VEH-roont EH-oom', gloss: 'The cohort therefore, and the tribune, and the attendants of the Jews seized Jesus and bound him', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'They led him first to Annas. He was the father-in-law of Caiaphas, who was high priest that year.',
        lines: [
          { form: 'Et adduxerunt eum ad Annam primum', sound: 'et ahd-dook-SEH-roont EH-oom ahd AHN-nahm PREE-moom', gloss: 'And they led him first to Annas' },
          { form: 'erat enim socer Caiphæ, qui erat pontifex anni illius', sound: 'EH-raht EH-neem SOH-cher KAH-ee-feh, kwee EH-raht PON-tee-feks AHN-nee EEL-lee-oos', gloss: 'for he was the father-in-law of Caiaphas, who was high priest that year', note: 'æ is eh.' },
        ],
      },
      {
        title: 'That one man die',
        body: 'Caiaphas had given counsel to the Jews. The counsel was that one man should die for the people.',
        lines: [
          { form: 'Erat autem Caiphas, qui consilium dederat Judæis', sound: 'EH-raht OW-tem KAH-ee-fahs, kwee kon-SEE-lee-oom deh-DEH-raht yoo-DEH-ees', gloss: 'And Caiaphas was the one who had given counsel to the Jews', note: 'æ is eh.' },
          { form: 'Quia expedit unum hominem mori pro populo', sound: 'KWEE-ah EKS-peh-deet OO-noom HOH-mee-nem MOH-ree proh POH-poo-loh', gloss: 'That it is expedient that one man die for the people', href: '/lexicon/L0037' },
        ],
      },
      {
        title: 'Say it again',
        body: 'That one man die for the people.',
        lines: [
          { form: 'unum hominem mori pro populo', sound: 'OO-noom HOH-mee-nem MOH-ree proh POH-poo-loh', gloss: 'that one man die for the people' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does expedit unum hominem mori pro populo mean?', answer: 'It is expedient that one man die for the people. hominem is accusative with the infinitive mori.' },
      { prompt: 'What does et ligaverunt eum mean?', answer: 'And they bound him.' },
      { prompt: 'How do you say hominem and Judæorum?', answer: 'HOH-mee-nem. yoo-deh-OH-room. æ is eh.' },
    ],
  }
}

function iAmNot(): CourseLesson {
  return {
    slug: 'i-am-not',
    title: 'I am not',
    aim: 'Hear Non sum as I am not.',
    practices: ['Numquid et tu ex discipulis es hominis istius?, Are you also one of this man disciples?', 'Non sum, I am not'],
    passage: { reference: 'John 18:15–18', href: john18 },
    status: 'ready',
    notes: [
      {
        title: 'I am not',
        body: 'Numquid leans toward no. The maid who kept the door asks whether Peter is also one of this man disciples. He says, I am not. Peter had followed, and another disciple who was known to the high priest brought him in. The servants and attendants were warming themselves, because it was cold, and Peter was standing with them and warming himself.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Simon Peter followed Jesus, and another disciple. That disciple was known to the high priest and went in with Jesus into the high priest court.',
        lines: [
          { form: 'Sequebatur autem Jesum Simon Petrus, et alius discipulus', sound: 'seh-kweh-BAH-toor OW-tem YEH-soom SEE-mon PEH-troos, et AH-lee-oos dee-SHEE-poo-loos', gloss: 'And Simon Peter followed Jesus, and another disciple', note: 'sc before i is sh.' },
          { form: 'et introivit cum Jesu in atrium pontificis', sound: 'et een-troh-EE-veet koom YEH-soo een AH-tree-oom pon-TEE-fee-chees', gloss: 'and went in with Jesus into the high priest court' },
        ],
      },
      {
        title: 'The words',
        body: 'Peter was standing outside at the door. The other disciple spoke to the portress and brought Peter in.',
        lines: [
          { form: 'Petrus autem stabat ad ostium foris', sound: 'PEH-troos OW-tem STAH-baht ahd OHS-tee-oom FOH-rees', gloss: 'And Peter was standing outside at the door' },
          { form: 'et dixit ostiariæ: et introduxit Petrum', sound: 'et DEEK-seet ohs-tee-AH-ree-eh: et een-troh-DOOK-seet PEH-troom', gloss: 'and spoke to the portress, and brought Peter in', note: 'æ is eh.' },
        ],
      },
      {
        title: 'I am not',
        body: 'The question expects a no. Peter gives the no.',
        lines: [
          { form: 'Numquid et tu ex discipulis es hominis istius?', sound: 'NOOM-kweed et too eks dee-SHEE-poo-lees ehs HOH-mee-nees EES-tee-oos?', gloss: 'Are you also one of this man disciples?', note: 'sc before i is sh.', href: '/lexicon/L0037' },
          { form: 'Dicit ille: Non sum', sound: 'DEE-cheet EEL-leh: non soom', gloss: 'He says: I am not' },
        ],
      },
      {
        title: 'Say it again',
        body: 'I am not.',
        lines: [
          { form: 'Non sum', sound: 'non soom', gloss: 'I am not' },
          { form: 'erat autem cum eis et Petrus stans, et calefaciens se', sound: 'EH-raht OW-tem koom EH-ees et PEH-troos stahns, et kah-leh-FAH-chee-ens seh', gloss: 'and Peter also was with them, standing and warming himself', note: 'c before i is ch.' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Non sum mean here?', answer: 'I am not. It answers the question whether he is one of the disciples.' },
      { prompt: 'What does Numquid et tu ex discipulis es mean?', answer: 'Are you also one of the disciples? Numquid leans toward no.' },
      { prompt: 'How do you say discipulis and calefaciens?', answer: 'dee-SHEE-poo-lees. sc before i is sh. kah-leh-FAH-chee-ens. c before i is ch.' },
    ],
  }
}

function iSpokeOpenly(): CourseLesson {
  return {
    slug: 'i-spoke-openly',
    title: 'I spoke openly',
    aim: 'Hear Ego palam locutus sum mundo as I have spoken openly to the world.',
    practices: ['Ego palam locutus sum mundo, I have spoken openly to the world', 'hi sciunt quæ dixerim ego, these know what I have said'],
    passage: { reference: 'John 18:19–21', href: john18 },
    status: 'ready',
    notes: [
      {
        title: 'Openly',
        body: 'palam is openly. He always taught in the synagogue and in the temple, where all the Jews come together, and he has spoken nothing in secret. quid locutus sim is an indirect question, and sim is subjunctive. Ask those who heard what I said to them. These know what I have said.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The high priest questioned Jesus about his disciples and about his teaching.',
        lines: [
          { form: 'Pontifex ergo interrogavit Jesum de discipulis suis, et de doctrina ejus', sound: 'PON-tee-feks ER-goh een-ter-roh-GAH-veet YEH-soom deh dee-SHEE-poo-lees SOO-ees, et deh DOK-tree-nah EH-yoos', gloss: 'The high priest therefore questioned Jesus about his disciples and about his teaching', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'I have spoken openly to the world. I always taught in the synagogue and in the temple, and I have spoken nothing in secret.',
        lines: [
          { form: 'Ego palam locutus sum mundo', sound: 'EH-goh PAH-lahm loh-KOO-toos soom MOON-doh', gloss: 'I have spoken openly to the world' },
          { form: 'ego semper docui in synagoga, et in templo, quo omnes Judæi conveniunt', sound: 'EH-goh SEM-per DOH-koo-ee een see-NAH-goh-gah, et een TEM-ploh, kwoh OM-nehs yoo-DEH-ee kon-VEH-nee-oont', gloss: 'I always taught in the synagogue and in the temple, where all the Jews come together', note: 'æ is eh.' },
          { form: 'et in occulto locutus sum nihil', sound: 'et een ok-KOOL-toh loh-KOO-toos soom NEE-heel', gloss: 'and in secret I have spoken nothing' },
        ],
      },
      {
        title: 'What I said',
        body: 'interroga is the command. sim and dixerim are subjunctive in the indirect questions.',
        lines: [
          { form: 'interroga eos qui audierunt quid locutus sim ipsis', sound: 'een-TER-roh-gah EH-ohs kwee ow-dee-EH-roont kweed loh-KOO-toos seem EEP-sees', gloss: 'ask those who have heard what I said to them' },
          { form: 'ecce hi sciunt quæ dixerim ego', sound: 'EHT-cheh hee SHEE-oont kweh DEEK-seh-reem EH-goh', gloss: 'behold, these know what I have said', note: 'sc before i is sh. æ is eh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'I have spoken openly to the world.',
        lines: [
          { form: 'Ego palam locutus sum mundo', sound: 'EH-goh PAH-lahm loh-KOO-toos soom MOON-doh', gloss: 'I have spoken openly to the world' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Ego palam locutus sum mundo mean?', answer: 'I have spoken openly to the world.' },
      { prompt: 'What does quid locutus sim ipsis mean?', answer: 'What I said to them. sim is subjunctive in the indirect question.' },
      { prompt: 'How do you say locutus and Judæi?', answer: 'loh-KOO-toos. yoo-DEH-ee. æ is eh.' },
    ],
  }
}

function ifISpokeEvil(): CourseLesson {
  return {
    slug: 'if-i-spoke-evil',
    title: 'If I spoke evil',
    aim: 'Hear Si male locutus sum as If I have spoken evil.',
    practices: ['Si male locutus sum, If I have spoken evil', 'si autem bene, quid me cædis?, but if well, why do you strike me?'],
    passage: { reference: 'John 18:22–24', href: john18 },
    status: 'ready',
    notes: [
      {
        title: 'If I have spoken evil',
        body: 'Both ifs are indicative. If he has spoken evil, bear witness of the evil. If well, why does the attendant strike him? One of the attendants had given Jesus a blow, saying, Do you answer the high priest so? Annas sent him bound to Caiaphas the high priest.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When he had said these things, one of the attendants gave Jesus a blow, saying, Do you answer the high priest so?',
        lines: [
          { form: 'unus assistens ministrorum dedit alapam Jesu, dicens: Sic respondes pontifici?', sound: 'OO-noos ahs-SEES-tens mee-nees-TROH-room DEH-deet AH-lah-pahm YEH-soo, DEE-chens: seek rehs-PON-dehs pon-TEE-fee-chee?', gloss: 'one of the attendants standing by gave Jesus a blow, saying: Do you answer the high priest so?' },
        ],
      },
      {
        title: 'The words',
        body: 'If I have spoken evil, bear witness of the evil. But if well, why do you strike me?',
        lines: [
          { form: 'Si male locutus sum, testimonium perhibe de malo', sound: 'see MAH-leh loh-KOO-toos soom, tehs-tee-MOH-nee-oom PER-hee-beh deh MAH-loh', gloss: 'If I have spoken evil, bear witness of the evil' },
          { form: 'si autem bene, quid me cædis?', sound: 'see OW-tem BEH-neh, kweed meh CHEH-dees?', gloss: 'but if well, why do you strike me?', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Bound',
        body: 'Annas sent him bound to Caiaphas the high priest.',
        lines: [
          { form: 'Et misit eum Annas ligatum ad Caipham pontificem', sound: 'et MEE-seet EH-oom AHN-nahs lee-GAH-toom ahd KAH-ee-fahm pon-TEE-fee-chem', gloss: 'And Annas sent him bound to Caiaphas the high priest' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Why do you strike me?',
        lines: [
          { form: 'quid me cædis?', sound: 'kweed meh CHEH-dees?', gloss: 'why do you strike me?' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Si male locutus sum, testimonium perhibe de malo mean?', answer: 'If I have spoken evil, bear witness of the evil.' },
      { prompt: 'What does quid me cædis? mean?', answer: 'Why do you strike me?' },
      { prompt: 'How do you say cædis and locutus?', answer: 'CHEH-dees. æ is eh. loh-KOO-toos.' },
    ],
  }
}

function theCockCrowed(): CourseLesson {
  return {
    slug: 'the-cock-crowed',
    title: 'The cock crowed',
    aim: 'Hear et statim gallus cantavit as and immediately the cock crowed.',
    practices: ['Negavit ille, et dixit: Non sum, He denied it, and said: I am not', 'et statim gallus cantavit, and immediately the cock crowed'],
    passage: { reference: 'John 18:25–27', href: john18 },
    status: 'ready',
    notes: [
      {
        title: 'The cock crowed',
        body: 'cantavit is perfect. Immediately the cock crowed. They asked Peter again whether he was also one of his disciples. He denied it and said, I am not. A servant of the high priest, a relative of the man whose ear Peter had cut off, asked whether he had not seen him in the garden with him. Peter denied again.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Simon Peter was standing and warming himself. They said to him, Are you also one of his disciples?',
        lines: [
          { form: 'Erat autem Simon Petrus stans, et calefaciens se', sound: 'EH-raht OW-tem SEE-mon PEH-troos stahns, et kah-leh-FAH-chee-ens seh', gloss: 'And Simon Peter was standing and warming himself', note: 'c before i is ch.' },
          { form: 'Dixerunt ergo ei: Numquid et tu ex discipulis ejus es?', sound: 'deek-SEH-roont ER-goh EH-ee: NOOM-kweed et too eks dee-SHEE-poo-lees EH-yoos ehs?', gloss: 'They said therefore to him: Are you also one of his disciples?', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'He denied it and said, I am not. One of the high priest servants, a relative of the man whose ear Peter had cut off, spoke.',
        lines: [
          { form: 'Negavit ille, et dixit: Non sum', sound: 'neh-GAH-veet EEL-leh, et DEEK-seet: non soom', gloss: 'He denied it, and said: I am not' },
          { form: 'Nonne ego te vidi in horto cum illo?', sound: 'NON-neh EH-goh teh VEE-dee een HOR-toh koom EEL-loh?', gloss: 'Did I not see you in the garden with him?' },
        ],
      },
      {
        title: 'The cock crowed',
        body: 'Peter denied again, and immediately the cock crowed.',
        lines: [
          { form: 'Iterum ergo negavit Petrus: et statim gallus cantavit', sound: 'EE-teh-room ER-goh neh-GAH-veet PEH-troos: et STAH-teem GAHL-loos kahn-TAH-veet', gloss: 'Peter therefore denied again, and immediately the cock crowed' },
        ],
      },
      {
        title: 'Say it again',
        body: 'I am not.',
        lines: [
          { form: 'Non sum', sound: 'non soom', gloss: 'I am not' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does et statim gallus cantavit mean?', answer: 'And immediately the cock crowed. cantavit is perfect.' },
      { prompt: 'What does Negavit ille, et dixit: Non sum mean?', answer: 'He denied it, and said: I am not.' },
      { prompt: 'How do you say cantavit and calefaciens?', answer: 'kahn-TAH-veet. kah-leh-FAH-chee-ens. c before i is ch.' },
    ],
  }
}

function lestTheyBeDefiled(): CourseLesson {
  return {
    slug: 'lest-they-be-defiled',
    title: 'Lest they be defiled',
    aim: 'Hear ut non contaminarentur as that they might not be defiled.',
    practices: ['ut non contaminarentur, sed ut manducarent Pascha, that they might not be defiled, but might eat the Passover', 'secundum legem vestram, according to your law'],
    passage: { reference: 'John 18:28–32', href: john18 },
    status: 'ready',
    notes: [
      {
        title: 'That they might not be defiled',
        body: 'ut non contaminarentur is purpose. They themselves did not enter the praetorium, so that they might not be defiled, but might eat the Passover. Pilate tells them to judge him according to their law. They say it is not lawful for them to put anyone to death. This was so that the word of Jesus might be fulfilled, signifying by what death he was to die.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'They lead Jesus from Caiaphas to the praetorium. It was morning, and they themselves did not enter the praetorium.',
        lines: [
          { form: 'Adducunt ergo Jesum a Caipha in prætorium', sound: 'AHD-doo-koont ER-goh YEH-soom ah KAH-ee-fah een preh-TOH-ree-oom', gloss: 'They therefore lead Jesus from Caiaphas to the praetorium', note: 'æ is eh.' },
          { form: 'et ipsi non introierunt in prætorium, ut non contaminarentur, sed ut manducarent Pascha', sound: 'et EEP-see non een-troh-ee-EH-roont een preh-TOH-ree-oom, oot non kon-tah-mee-nah-REN-toor, sed oot mahn-doo-KAH-rent PAHS-kah', gloss: 'and they themselves did not enter the praetorium, that they might not be defiled, but might eat the Passover', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'Pilate asks what accusation they bring. They say that if he were not a malefactor, they would not have handed him over.',
        lines: [
          { form: 'Quam accusationem affertis adversus hominem hunc?', sound: 'kwahm ahk-koo-sah-tsee-OH-nem ahf-FER-tees ahd-VER-soos HOH-mee-nem hoonk?', gloss: 'What accusation do you bring against this man?', href: '/lexicon/L0037' },
          { form: 'Si non esset hic malefactor, non tibi tradidissemus eum', sound: 'see non EHS-set heek mah-leh-FAHK-tor, non TEE-bee trah-dee-dees-SEH-moos EH-oom', gloss: 'If this man were not a malefactor, we would not have handed him over to you' },
        ],
      },
      {
        title: 'According to your law',
        body: 'Pilate tells them to take him and judge him according to their law. The word of Jesus is fulfilled, signifying by what death he was to die.',
        lines: [
          { form: 'Accipite eum vos, et secundum legem vestram judicate eum', sound: 'aht-CHEE-pee-teh EH-oom vohs, et seh-KOON-doom LEH-jem VEHS-trahm yoo-DEE-kah-teh EH-oom', gloss: 'Take him yourselves, and judge him according to your law', note: 'cc before i is t-ch.', href: '/lexicon/L0017' },
          { form: 'Ut sermo Jesu impleretur, quem dixit, significans qua morte esset moriturus', sound: 'oot SER-moh YEH-soo eem-pleh-REH-toor, kwem DEEK-seet, see-NYEE-fee-kahns kwah MOR-teh EHS-set moh-REE-too-roos', gloss: 'That the word of Jesus might be fulfilled which he said, signifying by what death he was to die', href: '/lexicon/L0039' },
        ],
      },
      {
        title: 'Say it again',
        body: 'That they might not be defiled.',
        lines: [
          { form: 'ut non contaminarentur, sed ut manducarent Pascha', sound: 'oot non kon-tah-mee-nah-REN-toor, sed oot mahn-doo-KAH-rent PAHS-kah', gloss: 'that they might not be defiled, but might eat the Passover' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ut non contaminarentur, sed ut manducarent Pascha mean?', answer: 'That they might not be defiled, but might eat the Passover.' },
      { prompt: 'What does secundum legem vestram mean?', answer: 'According to your law.' },
      { prompt: 'How do you say prætorium and legem?', answer: 'preh-TOH-ree-oom. æ is eh. LEH-jem. g before e is j.' },
    ],
  }
}

function myKingdom(): CourseLesson {
  return {
    slug: 'my-kingdom',
    title: 'My kingdom',
    aim: 'Hear Regnum meum non est de hoc mundo as My kingdom is not of this world.',
    practices: ['Tu es rex Judæorum?, Are you the king of the Jews?', 'Regnum meum non est de hoc mundo, My kingdom is not of this world'],
    passage: { reference: 'John 18:33–36', href: john18 },
    status: 'ready',
    notes: [
      {
        title: 'Not of this world',
        body: 'de hoc mundo is of this world. His kingdom is not of this world. If his kingdom were of this world, his attendants would fight so that he might not be handed over to the Jews. But now his kingdom is not from here. esset and decertarent are imperfect subjunctive. The kingdom is not of this world.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Pilate entered the praetorium again, and called Jesus, and said, Are you the king of the Jews?',
        lines: [
          { form: 'et vocavit Jesum, et dixit ei: Tu es rex Judæorum?', sound: 'et voh-KAH-veet YEH-soom, et DEEK-seet EH-ee: too ehs reks yoo-deh-OH-room?', gloss: 'and called Jesus, and said to him: Are you the king of the Jews?', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'Do you say this of yourself, or did others tell you of me? Pilate asks whether he is a Jew. Jesus own nation and the chief priests handed him over.',
        lines: [
          { form: 'A temetipso hoc dicis, an alii dixerunt tibi de me?', sound: 'ah teh-meh-TEEP-soh hok DEE-chees, ahn AH-lee-ee deek-SEH-roont TEE-bee deh meh?', gloss: 'Do you say this of yourself, or did others tell you of me?' },
          { form: 'Numquid ego Judæus sum?', sound: 'NOOM-kweed EH-goh yoo-DEH-oos soom?', gloss: 'Am I a Jew?', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Not of this world',
        body: 'If the kingdom were of this world, his attendants would fight. Now it is not from here.',
        lines: [
          { form: 'Regnum meum non est de hoc mundo', sound: 'REH-nyoom MEH-oom non est deh hok MOON-doh', gloss: 'My kingdom is not of this world' },
          { form: 'Si ex hoc mundo esset regnum meum, ministri mei utique decertarent ut non traderer Judæis', sound: 'see eks hok MOON-doh EHS-set REH-nyoom MEH-oom, mee-NEES-tree MEH-ee OO-tee-kweh deh-cher-TAH-rent oot non TRAH-deh-rer yoo-DEH-ees', gloss: 'If my kingdom were of this world, my attendants would fight so that I might not be handed over to the Jews', note: 'æ is eh.' },
          { form: 'nunc autem regnum meum non est hinc', sound: 'noonk OW-tem REH-nyoom MEH-oom non est heenk', gloss: 'but now my kingdom is not from here' },
        ],
      },
      {
        title: 'Say it again',
        body: 'My kingdom is not of this world.',
        lines: [
          { form: 'Regnum meum non est de hoc mundo', sound: 'REH-nyoom MEH-oom non est deh hok MOON-doh', gloss: 'My kingdom is not of this world' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Regnum meum non est de hoc mundo mean?', answer: 'My kingdom is not of this world.' },
      { prompt: 'What does Si ex hoc mundo esset regnum meum mean?', answer: 'If my kingdom were of this world. esset is imperfect subjunctive.' },
      { prompt: 'How do you say Judæorum and Judæis?', answer: 'yoo-deh-OH-room. yoo-DEH-ees. æ is eh.' },
    ],
  }
}

function whatIsTruth(): CourseLesson {
  return {
    slug: 'what-is-truth',
    title: 'What is truth',
    aim: 'Hear Quid est veritas? as What is truth?',
    practices: ['ut testimonium perhibeam veritati, that I may bear witness to the truth', 'Non hunc, sed Barabbam, Not this man, but Barabbas'],
    passage: { reference: 'John 18:37–40', href: john18 },
    status: 'ready',
    notes: [
      {
        title: 'What is truth',
        body: 'veritati is dative: that he may bear witness to the truth. Everyone who is of the truth hears his voice. Pilate says, What is truth? He finds no cause in him. They cry out, Not this man, but Barabbas. Barabbas was a robber.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Are you a king then? You say that I am a king. For this I was born, and for this I came into the world, that I may bear witness to the truth.',
        lines: [
          { form: 'Ergo rex es tu?', sound: 'ER-goh reks ehs too?', gloss: 'Are you a king then?' },
          { form: 'Tu dicis quia rex sum ego', sound: 'too DEE-chees KWEE-ah reks soom EH-goh', gloss: 'You say that I am a king' },
          { form: 'ut testimonium perhibeam veritati', sound: 'oot tehs-tee-MOH-nee-oom per-HEE-beh-ahm veh-ree-TAH-tee', gloss: 'that I may bear witness to the truth' },
        ],
      },
      {
        title: 'The words',
        body: 'Everyone who is of the truth hears his voice. Pilate says, What is truth? He finds no cause in him.',
        lines: [
          { form: 'omnis qui est ex veritate, audit vocem meam', sound: 'OM-nees kwee est eks veh-REE-tah-teh, OW-deet VOH-chem MEH-ahm', gloss: 'everyone who is of the truth hears my voice', href: '/lexicon/L0018' },
          { form: 'Quid est veritas?', sound: 'kweed est VEH-ree-tahs?', gloss: 'What is truth?', href: '/lexicon/L0018' },
          { form: 'Ego nullam invenio in eo causam', sound: 'EH-goh NOOL-lahm een-VEH-nee-oh een EH-oh KOW-sahm', gloss: 'I find no cause in him' },
        ],
      },
      {
        title: 'Not this man',
        body: 'It is the custom that he release one to them at the Passover. They cry out again, Not this man, but Barabbas.',
        lines: [
          { form: 'vultis ergo dimittam vobis regem Judæorum?', sound: 'VOOL-tees ER-goh dee-MEET-tahm VOH-bees REH-jem yoo-deh-OH-room?', gloss: 'will you therefore that I release to you the king of the Jews?', note: 'æ is eh.' },
          { form: 'Non hunc, sed Barabbam', sound: 'non hoonk, sed bah-RAHB-bahm', gloss: 'Not this man, but Barabbas' },
          { form: 'Erat autem Barabbas latro', sound: 'EH-raht OW-tem bah-RAHB-bahs LAH-troh', gloss: 'And Barabbas was a robber' },
        ],
      },
      {
        title: 'Say it again',
        body: 'What is truth?',
        lines: [
          { form: 'Quid est veritas?', sound: 'kweed est VEH-ree-tahs?', gloss: 'What is truth?' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Quid est veritas? mean?', answer: 'What is truth?' },
      { prompt: 'What does Non hunc, sed Barabbam mean?', answer: 'Not this man, but Barabbas.' },
      { prompt: 'How do you say veritas and veritati?', answer: 'VEH-ree-tahs. veh-ree-TAH-tee.' },
    ],
  }
}

function hailTheKing(): CourseLesson {
  return {
    slug: 'hail-the-king',
    title: 'Hail, the king',
    aim: 'Hear Ave, rex Judæorum as Hail, king of the Jews.',
    practices: ['Ave, rex Judæorum, Hail, king of the Jews', 'et dabant ei alapas, and they gave him blows'],
    passage: { reference: 'John 19:1–3', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'Hail',
        body: 'Ave is the greeting. They say, Hail, king of the Jews, and they give him blows. Pilate took Jesus and scourged him. The soldiers, plaiting a crown of thorns, put it on his head, and clothed him with a purple garment. capiti is dative, on his head.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Then Pilate took Jesus and scourged him.',
        lines: [
          { form: 'Tunc ergo apprehendit Pilatus Jesum, et flagellavit', sound: 'toonk ER-goh ahp-preh-HEN-deet pee-LAH-toos YEH-soom, et flah-jel-LAH-veet', gloss: 'Then therefore Pilate took Jesus and scourged him' },
        ],
      },
      {
        title: 'The words',
        body: 'The soldiers plaited a crown of thorns and put it on his head, and clothed him with a purple garment.',
        lines: [
          { form: 'Et milites plectentes coronam de spinis, imposuerunt capiti ejus', sound: 'et MEE-lee-tehs plek-TEN-tehs KOH-roh-nahm deh SPEE-nees, eem-poh-soo-EH-roont KAH-pee-tee EH-yoos', gloss: 'And the soldiers, plaiting a crown of thorns, put it on his head' },
          { form: 'et veste purpurea circumdederunt eum', sound: 'et VEHS-teh poor-POO-reh-ah cheer-koom-deh-DEH-roont EH-oom', gloss: 'and with a purple garment they clothed him' },
        ],
      },
      {
        title: 'Hail',
        body: 'They came to him and said, Hail, king of the Jews, and gave him blows.',
        lines: [
          { form: 'Et veniebant ad eum, et dicebant: Ave, rex Judæorum', sound: 'et veh-nee-EH-bahnt ahd EH-oom, et dee-CHEH-bahnt: AH-veh, reks yoo-deh-OH-room', gloss: 'And they came to him and said: Hail, king of the Jews', note: 'æ is eh.' },
          { form: 'et dabant ei alapas', sound: 'et DAH-bahnt EH-ee AH-lah-pahs', gloss: 'and they gave him blows' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Hail, king of the Jews.',
        lines: [
          { form: 'Ave, rex Judæorum', sound: 'AH-veh, reks yoo-deh-OH-room', gloss: 'Hail, king of the Jews' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Ave, rex Judæorum mean?', answer: 'Hail, king of the Jews.' },
      { prompt: 'What does imposuerunt capiti ejus mean?', answer: 'They put it on his head. capiti is dative.' },
      { prompt: 'How do you say flagellavit and Judæorum?', answer: 'flah-jel-LAH-veet. g before e is j. yoo-deh-OH-room. æ is eh.' },
    ],
  }
}

function beholdTheMan(): CourseLesson {
  return {
    slug: 'behold-the-man',
    title: 'Behold the man',
    aim: 'Hear Ecce homo as Behold the man.',
    practices: ['Ecce homo, Behold the man', 'nullam invenio in eo causam, I find no cause in him'],
    passage: { reference: 'John 19:4–5', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'Behold the man',
        body: 'Ecce homo sets the man before their eyes. Pilate brings him out so that they may know that he finds no cause in him. Jesus came out wearing the crown of thorns and the purple garment.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Pilate went out again and says to them, Behold, I bring him out to you, that you may know that I find no cause in him.',
        lines: [
          { form: 'Ecce adduco vobis eum foras, ut cognoscatis quia nullam invenio in eo causam', sound: 'EHT-cheh AHD-doo-koh VOH-bees EH-oom FOH-rahs, oot koh-nyohs-KAH-tees KWEE-ah NOOL-lahm een-VEH-nee-oh een EH-oh KOW-sahm', gloss: 'Behold, I bring him out to you, that you may know that I find no cause in him', note: 'gn is ny.' },
        ],
      },
      {
        title: 'The words',
        body: 'Jesus came out wearing the thorny crown and the purple garment.',
        lines: [
          { form: 'Exivit ergo Jesus portans coronam spineam, et purpureum vestimentum', sound: 'ek-SEE-veet ER-goh YEH-soos POR-tahns KOH-roh-nahm SPEE-neh-ahm, et poor-POO-reh-oom vehs-tee-MEN-toom', gloss: 'Jesus therefore came out wearing the thorny crown and the purple garment' },
        ],
      },
      {
        title: 'Behold the man',
        body: 'And he says to them, Behold the man.',
        lines: [
          { form: 'Et dicit eis: Ecce homo', sound: 'et DEE-cheet EH-ees: EHT-cheh HOH-moh', gloss: 'And he says to them: Behold the man', href: '/lexicon/L0037' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Behold the man.',
        lines: [
          { form: 'Ecce homo', sound: 'EHT-cheh HOH-moh', gloss: 'Behold the man' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Ecce homo mean?', answer: 'Behold the man.' },
      { prompt: 'What does ut cognoscatis quia nullam invenio in eo causam mean?', answer: 'That you may know that I find no cause in him.' },
      { prompt: 'How do you say cognoscatis and homo?', answer: 'koh-nyohs-KAH-tees. gn is ny. HOH-moh.' },
    ],
  }
}

function crucifyHim(): CourseLesson {
  return {
    slug: 'crucify-him',
    title: 'Crucify him',
    aim: 'Hear Crucifige, crucifige eum as Crucify, crucify him.',
    practices: ['Crucifige, crucifige eum, Crucify, crucify him', 'quia Filium Dei se fecit, because he made himself the Son of God'],
    passage: { reference: 'John 19:6–7', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'Crucify',
        body: 'Crucifige is the command. The chief priests and the attendants cry, Crucify, crucify him. Pilate says he finds no cause in him. The Jews answer that they have a law, and according to the law he ought to die, because he made himself the Son of God.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When the chief priests and the attendants saw him, they cried out, saying, Crucify, crucify him.',
        lines: [
          { form: 'Cum ergo vidissent eum pontifices et ministri, clamabant, dicentes: Crucifige, crucifige eum', sound: 'koom ER-goh vee-DEES-sent EH-oom pon-TEE-fee-chehs et mee-NEES-tree, klah-MAH-bahnt, dee-CHEN-tehs: kroo-CHEE-fee-jeh, kroo-CHEE-fee-jeh EH-oom', gloss: 'When therefore the chief priests and the attendants had seen him, they cried out, saying: Crucify, crucify him' },
        ],
      },
      {
        title: 'The words',
        body: 'Pilate says, Take him yourselves and crucify him, for I find no cause in him.',
        lines: [
          { form: 'Accipite eum vos, et crucifigite: ego enim non invenio in eo causam', sound: 'aht-CHEE-pee-teh EH-oom vohs, et kroo-chee-FEE-jee-teh: EH-goh EH-neem non een-VEH-nee-oh een EH-oh KOW-sahm', gloss: 'Take him yourselves and crucify him, for I find no cause in him', note: 'cc before i is t-ch.' },
        ],
      },
      {
        title: 'The Son of God',
        body: 'They have a law. According to the law he ought to die, because he made himself the Son of God.',
        lines: [
          { form: 'Nos legem habemus, et secundum legem debet mori', sound: 'nohs LEH-jem HAH-beh-moos, et seh-KOON-doom LEH-jem DEH-bet MOH-ree', gloss: 'We have a law, and according to the law he ought to die', href: '/lexicon/L0017' },
          { form: 'quia Filium Dei se fecit', sound: 'KWEE-ah FEE-lee-oom DEH-ee seh FEH-cheet', gloss: 'because he made himself the Son of God', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Crucify him.',
        lines: [
          { form: 'Crucifige, crucifige eum', sound: 'kroo-CHEE-fee-jeh, kroo-CHEE-fee-jeh EH-oom', gloss: 'Crucify, crucify him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Crucifige, crucifige eum mean?', answer: 'Crucify, crucify him. Crucifige is the command.' },
      { prompt: 'What does quia Filium Dei se fecit mean?', answer: 'Because he made himself the Son of God.' },
      { prompt: 'How do you say legem and Crucifige?', answer: 'LEH-jem. g before e is j. kroo-CHEE-fee-jeh. c before i is ch. g before e is j.' },
    ],
  }
}

function noPower(): CourseLesson {
  return {
    slug: 'no-power',
    title: 'No power',
    aim: 'Hear nisi tibi datum esset desuper as unless it had been given you from above.',
    practices: ['Non haberes potestatem adversum me ullam, You would have no power against me', 'majus peccatum habet, he has the greater sin'],
    passage: { reference: 'John 19:8–11', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'From above',
        body: 'haberes and esset are subjunctive. You would have no power against me at all, unless it had been given you from above. Therefore he who handed him over has the greater sin. When Pilate had heard this word, he was more afraid. Jesus gave him no answer.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When Pilate had heard this word, he was more afraid.',
        lines: [
          { form: 'Cum ergo audisset Pilatus hunc sermonem, magis timuit', sound: 'koom ER-goh ow-DEES-set pee-LAH-toos hoonk SER-moh-nem, MAH-jees tee-MOO-eet', gloss: 'When therefore Pilate had heard this word, he was more afraid', href: '/lexicon/L0039' },
        ],
      },
      {
        title: 'The words',
        body: 'He entered the praetorium again and said to Jesus, Where are you from? Jesus gave him no answer. Do you not speak to me?',
        lines: [
          { form: 'et dixit ad Jesum: Unde es tu?', sound: 'et DEEK-seet ahd YEH-soom: OON-deh ehs too?', gloss: 'and he said to Jesus: Where are you from?' },
          { form: 'Jesus autem responsum non dedit ei', sound: 'YEH-soos OW-tem rehs-PON-soom non DEH-deet EH-ee', gloss: 'But Jesus gave him no answer' },
          { form: 'Mihi non loqueris?', sound: 'MEE-hee non LOH-kweh-rees?', gloss: 'Do you not speak to me?' },
        ],
      },
      {
        title: 'From above',
        body: 'The power to crucify and the power to release are the powers Pilate names. Jesus answers that the power is from above.',
        lines: [
          { form: 'nescis quia potestatem habeo crucifigere te, et potestatem habeo dimittere te?', sound: 'NEH-shees KWEE-ah poh-TEHS-tah-tem HAH-beh-oh kroo-chee-FEE-jeh-reh teh, et poh-TEHS-tah-tem HAH-beh-oh dee-MEET-teh-reh teh?', gloss: 'do you not know that I have power to crucify you, and power to release you?', note: 'sc before i is sh.' },
          { form: 'Non haberes potestatem adversum me ullam, nisi tibi datum esset desuper', sound: 'non hah-BEH-rehs poh-TEHS-tah-tem ahd-VER-soom meh OOL-lahm, NEE-see TEE-bee DAH-toom EHS-set DEH-soo-per', gloss: 'You would have no power against me at all, unless it had been given you from above' },
          { form: 'Propterea qui me tradidit tibi, majus peccatum habet', sound: 'prop-TEH-reh-ah kwee meh TRAH-dee-deet TEE-bee, MAH-yoos pek-KAH-toom HAH-bet', gloss: 'Therefore he who handed me over to you has the greater sin', href: '/lexicon/L0023' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Unless it had been given you from above.',
        lines: [
          { form: 'nisi tibi datum esset desuper', sound: 'NEE-see TEE-bee DAH-toom EHS-set DEH-soo-per', gloss: 'unless it had been given you from above' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does nisi tibi datum esset desuper mean?', answer: 'Unless it had been given you from above.' },
      { prompt: 'What does majus peccatum habet mean?', answer: 'He has the greater sin.' },
      { prompt: 'How do you say haberes and peccatum?', answer: 'hah-BEH-rehs. The e is long. pek-KAH-toom.' },
    ],
  }
}

function noKingButCaesar(): CourseLesson {
  return {
    slug: 'no-king-but-caesar',
    title: 'No king but Caesar',
    aim: 'Hear Non habemus regem, nisi Cæsarem as We have no king but Caesar.',
    practices: ['Si hunc dimittis, non es amicus Cæsaris, If you release this man, you are not Caesar friend', 'Non habemus regem, nisi Cæsarem, We have no king but Caesar'],
    passage: { reference: 'John 19:12–15', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'But Caesar',
        body: 'nisi Cæsarem is but Caesar, the only king they will name. If Pilate releases this man, he is not Caesar friend. Everyone who makes himself a king speaks against Caesar. It was the preparation of the Passover, about the sixth hour. Behold your king. They cry, Away with him, crucify him.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'From then on Pilate sought to release him. The Jews cried out, If you release this man, you are not Caesar friend.',
        lines: [
          { form: 'Et exinde quærebat Pilatus dimittere eum', sound: 'et ek-SEEN-deh kweh-REH-baht pee-LAH-toos dee-MEET-teh-reh EH-oom', gloss: 'And from then on Pilate sought to release him', note: 'æ is eh.' },
          { form: 'Si hunc dimittis, non es amicus Cæsaris', sound: 'see hoonk dee-MEET-tees, non ehs AH-mee-koos CHEH-sah-rees', gloss: 'If you release this man, you are not Caesar friend', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'Pilate sat on the judgment seat, in the place called Lithostrotos, and in Hebrew Gabbatha. It was the preparation of the Passover, about the sixth hour.',
        lines: [
          { form: 'et sedit pro tribunali, in loco qui dicitur Lithostrotos, hebraice autem Gabbatha', sound: 'et SEH-deet proh tree-BOO-nah-lee, een LOH-koh kwee DEE-chee-toor lee-TOHS-troh-tohs, heh-BRAH-ee-cheh OW-tem GAHB-bah-tah', gloss: 'and he sat on the judgment seat, in the place called Lithostrotos, and in Hebrew Gabbatha' },
          { form: 'Erat autem parasceve Paschæ, hora quasi sexta', sound: 'EH-raht OW-tem pah-rah-SHEH-veh PAHS-keh, HOH-rah KWAH-see SEKS-tah', gloss: 'And it was the preparation of the Passover, about the sixth hour', note: 'æ is eh. sc before e is sh.' },
        ],
      },
      {
        title: 'But Caesar',
        body: 'Behold your king. They cry that he be taken away and crucified. The chief priests answer that they have no king but Caesar.',
        lines: [
          { form: 'et dicit Judæis: Ecce rex vester', sound: 'et DEE-cheet yoo-DEH-ees: EHT-cheh reks VEHS-ter', gloss: 'and he says to the Jews: Behold your king', note: 'æ is eh.' },
          { form: 'Tolle, tolle, crucifige eum', sound: 'TOL-leh, TOL-leh, kroo-CHEE-fee-jeh EH-oom', gloss: 'Away with him, away with him, crucify him' },
          { form: 'Non habemus regem, nisi Cæsarem', sound: 'non HAH-beh-moos REH-jem, NEE-see CHEH-sah-rem', gloss: 'We have no king but Caesar', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'We have no king but Caesar.',
        lines: [
          { form: 'Non habemus regem, nisi Cæsarem', sound: 'non HAH-beh-moos REH-jem, NEE-see CHEH-sah-rem', gloss: 'We have no king but Caesar' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Non habemus regem, nisi Cæsarem mean?', answer: 'We have no king but Caesar.' },
      { prompt: 'What does Si hunc dimittis, non es amicus Cæsaris mean?', answer: 'If you release this man, you are not Caesar friend.' },
      { prompt: 'How do you say Cæsarem and parasceve?', answer: 'CHEH-sah-rem. æ is eh. pah-RAH-sheh-veh. sc before e is sh.' },
    ],
  }
}

function bearingTheCross(): CourseLesson {
  return {
    slug: 'bearing-the-cross',
    title: 'Bearing the cross',
    aim: 'Hear bajulans sibi crucem as bearing the cross for himself.',
    practices: ['ut crucifigeretur, that he might be crucified', 'bajulans sibi crucem, bearing the cross for himself'],
    passage: { reference: 'John 19:16–18', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'The cross',
        body: 'crucem is the object of the bearing. He went out, bearing the cross for himself, to the place called the place of Calvary, in Hebrew Golgotha. There they crucified him, and with him two others, one on each side, and Jesus in the middle. Pilate handed him over to them that he might be crucified.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Then he handed him over to them that he might be crucified. They took Jesus and led him out.',
        lines: [
          { form: 'Tunc ergo tradidit eis illum ut crucifigeretur', sound: 'toonk ER-goh TRAH-dee-deet EH-ees EEL-loom oot kroo-chee-fee-jeh-REH-toor', gloss: 'Then therefore he handed him over to them that he might be crucified' },
          { form: 'Susceperunt autem Jesum, et eduxerunt', sound: 'soo-sheh-PEH-roont OW-tem YEH-soom, et eh-dook-SEH-roont', gloss: 'And they took Jesus and led him out', note: 'sc before e is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'Bearing the cross for himself, he went out to the place called the place of Calvary, in Hebrew Golgotha.',
        lines: [
          { form: 'Et bajulans sibi crucem exivit in eum, qui dicitur Calvariæ locum, hebraice autem Golgotha', sound: 'et BAH-yoo-lahns SEE-bee KROO-chem ek-SEE-veet een EH-oom, kwee DEE-chee-toor kahl-VAH-ree-eh LOH-koom, heh-BRAH-ee-cheh OW-tem GOL-goh-tah', gloss: 'And bearing the cross for himself he went out to the place called the place of Calvary, and in Hebrew Golgotha', note: 'æ is eh.', href: '/lexicon/L0038' },
        ],
      },
      {
        title: 'In the middle',
        body: 'There they crucified him, and with him two others, one on this side and one on that, and Jesus in the middle.',
        lines: [
          { form: 'ubi crucifixerunt eum, et cum eo alios duos hinc et hinc, medium autem Jesum', sound: 'OO-bee kroo-chee-feek-SEH-roont EH-oom, et koom EH-oh AH-lee-ohs DOO-ohs heenk et heenk, MEH-dee-oom OW-tem YEH-soom', gloss: 'where they crucified him, and with him two others, one on each side, and Jesus in the middle' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Bearing the cross for himself.',
        lines: [
          { form: 'bajulans sibi crucem', sound: 'BAH-yoo-lahns SEE-bee KROO-chem', gloss: 'bearing the cross for himself' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does bajulans sibi crucem mean?', answer: 'Bearing the cross for himself.' },
      { prompt: 'What does ut crucifigeretur mean?', answer: 'That he might be crucified.' },
      { prompt: 'How do you say crucem and Calvariæ?', answer: 'KROO-chem. c before e is ch. kahl-VAH-ree-eh. æ is eh.' },
    ],
  }
}

function whatIHaveWritten(): CourseLesson {
  return {
    slug: 'what-i-have-written',
    title: 'What I have written',
    aim: 'Hear Quod scripsi, scripsi as What I have written, I have written.',
    practices: ['Quod scripsi, scripsi, What I have written, I have written', 'Jesus Nazarenus, Rex Judæorum, Jesus of Nazareth, the King of the Jews'],
    passage: { reference: 'John 19:19–22', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'I have written',
        body: 'scripsi is perfect, said twice. What he has written, he has written. Pilate wrote a title and put it on the cross: Jesus of Nazareth, the King of the Jews. Many of the Jews read it, because the place was near the city, and it was written in Hebrew, Greek, and Latin. The chief priests say, Do not write, The King of the Jews, but that he said, I am King of the Jews.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Pilate also wrote a title and put it on the cross. It was written: Jesus of Nazareth, the King of the Jews.',
        lines: [
          { form: 'Scripsit autem et titulum Pilatus, et posuit super crucem', sound: 'SKREEP-seet OW-tem et TEE-too-loom pee-LAH-toos, et poh-SOO-eet SOO-per KROO-chem', gloss: 'And Pilate also wrote a title, and put it on the cross', href: '/lexicon/L0038' },
          { form: 'Erat autem scriptum: Jesus Nazarenus, Rex Judæorum', sound: 'EH-raht OW-tem SKREEP-toom: YEH-soos nah-dzah-REH-noos, reks yoo-deh-OH-room', gloss: 'And it was written: Jesus of Nazareth, the King of the Jews', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The words',
        body: 'Many of the Jews read this title, because the place was near the city. It was written in Hebrew, Greek, and Latin.',
        lines: [
          { form: 'Hunc ergo titulum multi Judæorum legerunt: quia prope civitatem erat locus, ubi crucifixus est Jesus', sound: 'hoonk ER-goh TEE-too-loom MOOL-tee yoo-deh-OH-room leh-JEH-roont: KWEE-ah PROH-peh chee-VEE-tah-tem EH-raht LOH-koos, OO-bee kroo-chee-FEEK-soos est YEH-soos', gloss: 'Many of the Jews therefore read this title, because the place where Jesus was crucified was near the city', note: 'æ is eh.' },
          { form: 'et erat scriptum hebraice, græce, et latine', sound: 'et EH-raht SKREEP-toom heh-BRAH-ee-cheh, GREH-cheh, et LAH-tee-neh', gloss: 'and it was written in Hebrew, Greek, and Latin', note: 'æ is eh.' },
        ],
      },
      {
        title: 'I have written',
        body: 'Noli scribere is the command they want. Pilate answers with the perfect, twice.',
        lines: [
          { form: 'Noli scribere: Rex Judæorum: sed quia ipse dixit: Rex sum Judæorum', sound: 'NOH-lee SKREE-beh-reh: reks yoo-deh-OH-room: sed KWEE-ah EEP-seh DEEK-seet: reks soom yoo-deh-OH-room', gloss: 'Do not write, The King of the Jews, but that he said, I am King of the Jews', note: 'æ is eh.' },
          { form: 'Quod scripsi, scripsi', sound: 'kwod SKREEP-see, SKREEP-see', gloss: 'What I have written, I have written' },
        ],
      },
      {
        title: 'Say it again',
        body: 'What I have written, I have written.',
        lines: [
          { form: 'Quod scripsi, scripsi', sound: 'kwod SKREEP-see, SKREEP-see', gloss: 'What I have written, I have written' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Quod scripsi, scripsi mean?', answer: 'What I have written, I have written. scripsi is perfect.' },
      { prompt: 'What does Noli scribere mean?', answer: 'Do not write.' },
      { prompt: 'How do you say scripsi and græce?', answer: 'SKREEP-see. GREH-cheh. æ is eh.' },
    ],
  }
}

function letUsCastLots(): CourseLesson {
  return {
    slug: 'let-us-cast-lots',
    title: 'Let us cast lots',
    aim: 'Hear Non scindamus eam, sed sortiamur as Let us not tear it, but cast lots.',
    practices: ['Non scindamus eam, Let us not tear it', 'sed sortiamur de illa cujus sit, but let us cast lots for it, whose it shall be'],
    passage: { reference: 'John 19:23–24', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'Let us cast lots',
        body: 'scindamus and sortiamur are the soldiers proposal: let us not tear it, but let us cast lots for it. cujus sit is whose it shall be, and sit is subjunctive. This was so that the Scripture might be fulfilled: They parted my garments among them, and upon my vesture they cast lots. The tunic was without seam, woven from the top throughout.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When the soldiers had crucified him, they took his garments and the tunic.',
        lines: [
          { form: 'Milites ergo cum crucifixissent eum, acceperunt vestimenta ejus', sound: 'MEE-lee-tehs ER-goh koom kroo-chee-feek-SEES-sent EH-oom, aht-cheh-PEH-roont vehs-tee-MEN-tah EH-yoos', gloss: 'The soldiers therefore, when they had crucified him, took his garments', note: 'cc before e is t-ch.' },
          { form: 'Erat autem tunica inconsutilis, desuper contexta per totum', sound: 'EH-raht OW-tem TOO-nee-kah een-kon-SOO-tee-lees, DEH-soo-per kon-TEKS-tah per TOH-toom', gloss: 'And the tunic was without seam, woven from the top throughout' },
        ],
      },
      {
        title: 'The words',
        body: 'They said to one another, Let us not tear it, but let us cast lots for it, whose it shall be.',
        lines: [
          { form: 'Dixerunt ergo ad invicem: Non scindamus eam, sed sortiamur de illa cujus sit', sound: 'deek-SEH-roont ER-goh ahd EEN-vee-chem: non sheen-DAH-moos EH-ahm, sed sor-TEE-ah-moor deh EEL-lah KOO-yoos seet', gloss: 'They said therefore to one another: Let us not tear it, but let us cast lots for it, whose it shall be', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'That the Scripture might be fulfilled',
        body: 'The parting and the lot are the words of the Scripture. And the soldiers did these things.',
        lines: [
          { form: 'Ut Scriptura impleretur, dicens: Partiti sunt vestimenta mea sibi', sound: 'oot skreep-TOO-rah eem-pleh-REH-toor, DEE-chens: PAHR-tee-tee soont vehs-tee-MEN-tah MEH-ah SEE-bee', gloss: 'That the Scripture might be fulfilled, saying: They parted my garments among them', note: 'sc before r is skr.' },
          { form: 'et in vestem meam miserunt sortem', sound: 'et een VEHS-tem MEH-ahm mee-SEH-roont SOR-tem', gloss: 'and upon my vesture they cast lots' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Let us not tear it.',
        lines: [
          { form: 'Non scindamus eam', sound: 'non sheen-DAH-moos EH-ahm', gloss: 'Let us not tear it' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Non scindamus eam, sed sortiamur mean?', answer: 'Let us not tear it, but let us cast lots. Both verbs are subjunctive.' },
      { prompt: 'What does cujus sit mean?', answer: 'Whose it shall be. sit is subjunctive.' },
      { prompt: 'How do you say scindamus and Scriptura?', answer: 'sheen-DAH-moos. sc before i is sh. skreep-TOO-rah.' },
    ],
  }
}

function beholdYourSon(): CourseLesson {
  return {
    slug: 'behold-your-son',
    title: 'Behold your son',
    aim: 'Hear Mulier, ecce filius tuus as Woman, behold your son.',
    practices: ['Mulier, ecce filius tuus, Woman, behold your son', 'Ecce mater tua, Behold your mother'],
    passage: { reference: 'John 19:25–27', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'Behold your son',
        body: 'ecce with the nominative presents the person. Woman, behold your son. Then to the disciple, Behold your mother. From that hour the disciple took her into his own home. There stood by the cross of Jesus his mother, and his mother sister, Mary of Cleophas, and Mary Magdalene.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'There stood by the cross of Jesus his mother, and his mother sister, Mary of Cleophas, and Mary Magdalene.',
        lines: [
          { form: 'Stabant autem juxta crucem Jesu mater ejus, et soror matris ejus, Maria Cleophæ, et Maria Magdalene', sound: 'STAH-bahnt OW-tem YOOKS-tah KROO-chem YEH-soo MAH-ter EH-yoos, et SOH-ror MAH-trees EH-yoos, MAH-ree-ah KLEH-oh-feh, et MAH-ree-ah mahg-DAH-leh-neh', gloss: 'And there stood by the cross of Jesus his mother, and his mother sister, Mary of Cleophas, and Mary Magdalene', note: 'æ is eh.', href: '/lexicon/L0038' },
        ],
      },
      {
        title: 'The words',
        body: 'When Jesus had seen his mother, and the disciple standing whom he loved, he says to his mother, Woman, behold your son.',
        lines: [
          { form: 'Cum vidisset ergo Jesus matrem, et discipulum stantem, quem diligebat', sound: 'koom vee-DEES-set ER-goh YEH-soos MAH-trem, et dee-SHEE-poo-loom STAHN-tem, kwem dee-lee-JEH-baht', gloss: 'When Jesus therefore had seen his mother, and the disciple standing whom he loved', note: 'sc before i is sh.' },
          { form: 'dicit matri suæ: Mulier, ecce filius tuus', sound: 'DEE-cheet MAH-tree SOO-eh: MOO-lee-er, EHT-cheh FEE-lee-oos TOO-oos', gloss: 'he says to his mother: Woman, behold your son', note: 'æ is eh.', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'Behold your mother',
        body: 'Then he says to the disciple, Behold your mother. From that hour the disciple took her to his own.',
        lines: [
          { form: 'Deinde dicit discipulo: Ecce mater tua', sound: 'deh-EEN-deh DEE-cheet dee-SHEE-poo-loh: EHT-cheh MAH-ter TOO-ah', gloss: 'Then he says to the disciple: Behold your mother', note: 'sc before i is sh.' },
          { form: 'Et ex illa hora accepit eam discipulus in sua', sound: 'et eks EEL-lah HOH-rah aht-CHEH-peet EH-ahm dee-SHEE-poo-loos een SOO-ah', gloss: 'And from that hour the disciple took her to his own', note: 'cc before e is t-ch. sc before i is sh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Behold your son.',
        lines: [
          { form: 'ecce filius tuus', sound: 'EHT-cheh FEE-lee-oos TOO-oos', gloss: 'behold your son' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Mulier, ecce filius tuus mean?', answer: 'Woman, behold your son.' },
      { prompt: 'What does Ecce mater tua mean?', answer: 'Behold your mother.' },
      { prompt: 'How do you say filius and crucem?', answer: 'FEE-lee-oos. KROO-chem. c before e is ch.' },
    ],
  }
}

function itIsFinished(): CourseLesson {
  return {
    slug: 'it-is-finished',
    title: 'It is finished',
    aim: 'Hear Consummatum est as It is finished.',
    practices: ['Sitio, I thirst', 'Consummatum est, It is finished'],
    passage: { reference: 'John 19:28–30', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'It is finished',
        body: 'Consummatum est is perfect. It is finished. After this, Jesus, knowing that all things were accomplished, that the Scripture might be fulfilled, said, I thirst. When he had received the vinegar, he said, It is finished. And bowing his head, he gave up the spirit.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'After this, Jesus, knowing that all things were accomplished, that the Scripture might be fulfilled, said, I thirst.',
        lines: [
          { form: 'Postea sciens Jesus quia omnia consummata sunt, ut consummaretur Scriptura, dixit: Sitio', sound: 'POHS-teh-ah SHEE-ens YEH-soos KWEE-ah OM-nee-ah kon-soom-MAH-tah soont, oot kon-soom-mah-REH-toor skreep-TOO-rah, DEEK-seet: SEE-tsee-oh', gloss: 'After this Jesus, knowing that all things were accomplished, that the Scripture might be fulfilled, said: I thirst', note: 'sc before i is sh. ti before a vowel is ts.' },
        ],
      },
      {
        title: 'The words',
        body: 'A vessel was set there full of vinegar. They put a sponge full of vinegar on hyssop and brought it to his mouth.',
        lines: [
          { form: 'Vas ergo erat positum aceto plenum', sound: 'vahs ER-goh EH-raht POH-see-toom AH-cheh-toh PLEH-noom', gloss: 'A vessel therefore was set there full of vinegar' },
          { form: 'Illi autem spongiam plenam aceto, hyssopo circumponentes, obtulerunt ori ejus', sound: 'EEL-lee OW-tem SPON-jee-ahm PLEH-nahm AH-cheh-toh, HEES-soh-poh cheer-koom-poh-NEN-tehs, ob-too-LEH-roont OH-ree EH-yoos', gloss: 'And they, putting a sponge full of vinegar on hyssop, brought it to his mouth' },
        ],
      },
      {
        title: 'It is finished',
        body: 'When he had received the vinegar, he said, It is finished. Bowing his head, he gave up the spirit.',
        lines: [
          { form: 'Cum ergo accepisset Jesus acetum, dixit: Consummatum est', sound: 'koom ER-goh aht-cheh-PEES-set YEH-soos AH-cheh-toom, DEEK-seet: kon-soom-MAH-toom est', gloss: 'When Jesus therefore had received the vinegar, he said: It is finished', note: 'cc before e is t-ch.' },
          { form: 'Et inclinato capite tradidit spiritum', sound: 'et een-klee-NAH-toh KAH-pee-teh TRAH-dee-deet SPEE-ree-toom', gloss: 'And bowing his head he gave up the spirit', href: '/lexicon/L0015' },
        ],
      },
      {
        title: 'Say it again',
        body: 'It is finished.',
        lines: [
          { form: 'Consummatum est', sound: 'kon-soom-MAH-toom est', gloss: 'It is finished' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Consummatum est mean?', answer: 'It is finished.' },
      { prompt: 'What does Sitio mean?', answer: 'I thirst.' },
      { prompt: 'How do you say Sitio and spiritum?', answer: 'SEE-tsee-oh. ti before a vowel is ts. SPEE-ree-toom.' },
    ],
  }
}

function bloodAndWater(): CourseLesson {
  return {
    slug: 'blood-and-water',
    title: 'Blood and water',
    aim: 'Hear exivit sanguis et aqua as there came out blood and water.',
    practices: ['lancea latus ejus aperuit, with a spear he opened his side', 'exivit sanguis et aqua, there came out blood and water'],
    passage: { reference: 'John 19:31–34', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'Blood and water',
        body: 'lancea is ablative, the means: with a spear he opened his side, and immediately there came out blood and water. The Jews asked Pilate that the bodies might not remain on the cross on the sabbath, for that sabbath day was a great day. The soldiers broke the legs of the first and of the other who was crucified with him. When they came to Jesus and saw that he was already dead, they did not break his legs.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'The Jews, because it was the preparation, asked that the bodies might not remain on the cross on the sabbath.',
        lines: [
          { form: 'ut non remanerent in cruce corpora sabbato', sound: 'oot non reh-mah-NEH-rent een KROO-cheh KOR-poh-rah sahb-BAH-toh', gloss: 'that the bodies might not remain on the cross on the sabbath', href: '/lexicon/L0038' },
          { form: 'rogaverunt Pilatum ut frangerentur eorum crura, et tollerentur', sound: 'roh-gah-VEH-roont pee-LAH-toom oot frahn-jeh-REN-toor eh-OH-room KROO-rah, et tol-leh-REN-toor', gloss: 'they asked Pilate that their legs might be broken and they might be taken away' },
        ],
      },
      {
        title: 'The words',
        body: 'The soldiers came and broke the legs of the first, and of the other who was crucified with him. When they came to Jesus, as they saw that he was already dead, they did not break his legs.',
        lines: [
          { form: 'et primi quidem fregerunt crura, et alterius, qui crucifixus est cum eo', sound: 'et PREE-mee KWEE-dem freh-JEH-roont KROO-rah, et ahl-TEH-ree-oos, kwee kroo-chee-FEEK-soos est koom EH-oh', gloss: 'and of the first indeed they broke the legs, and of the other who was crucified with him' },
          { form: 'ut viderunt eum jam mortuum, non fregerunt ejus crura', sound: 'oot vee-DEH-roont EH-oom yahm MOR-too-oom, non freh-JEH-roont EH-yoos KROO-rah', gloss: 'as they saw that he was already dead, they did not break his legs' },
        ],
      },
      {
        title: 'Blood and water',
        body: 'One of the soldiers opened his side with a spear, and immediately there came out blood and water.',
        lines: [
          { form: 'sed unus militum lancea latus ejus aperuit, et continuo exivit sanguis et aqua', sound: 'sed OO-noos MEE-lee-toom LAHN-cheh-ah LAH-toos EH-yoos ah-peh-ROO-eet, et kon-TEE-noo-oh ek-SEE-veet SAHN-gwees et AH-kwah', gloss: 'but one of the soldiers with a spear opened his side, and immediately there came out blood and water' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Blood and water.',
        lines: [
          { form: 'exivit sanguis et aqua', sound: 'ek-SEE-veet SAHN-gwees et AH-kwah', gloss: 'there came out blood and water' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does lancea latus ejus aperuit mean?', answer: 'With a spear he opened his side. lancea is ablative.' },
      { prompt: 'What does exivit sanguis et aqua mean?', answer: 'There came out blood and water.' },
      { prompt: 'How do you say cruce?', answer: 'KROO-cheh. c before u is k.' },
    ],
  }
}

function notABone(): CourseLesson {
  return {
    slug: 'not-a-bone',
    title: 'Not a bone',
    aim: 'Hear Os non comminuetis ex eo as You shall not break a bone of him.',
    practices: ['Os non comminuetis ex eo, You shall not break a bone of him', 'Videbunt in quem transfixerunt, They shall look on him whom they pierced'],
    passage: { reference: 'John 19:35–37', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'Not a bone',
        body: 'comminuetis is future. You shall not break a bone of him. These things were done that the Scripture might be fulfilled. And again another Scripture says, They shall look on him whom they pierced. He who saw it has borne witness, and his witness is true, that you also may believe.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'He who saw it has borne witness, and his witness is true. He knows that he says true things, that you also may believe.',
        lines: [
          { form: 'Et qui vidit, testimonium perhibuit: et verum est testimonium ejus', sound: 'et kwee VEE-deet, tehs-tee-MOH-nee-oom per-hee-BOO-eet: et VEH-room est tehs-tee-MOH-nee-oom EH-yoos', gloss: 'And he who saw it has borne witness, and his witness is true' },
          { form: 'Et ille scit quia vera dicit: ut et vos credatis', sound: 'et EEL-leh sheet KWEE-ah VEH-rah DEE-cheet: oot et vohs kreh-DAH-tees', gloss: 'And he knows that he says true things, that you also may believe', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'These things were done that the Scripture might be fulfilled: You shall not break a bone of him.',
        lines: [
          { form: 'Facta sunt enim hæc ut Scriptura impleretur: Os non comminuetis ex eo', sound: 'FAHK-tah soont EH-neem hek oot skreep-TOO-rah eem-pleh-REH-toor: ohs non kom-mee-NOO-eh-tees eks EH-oh', gloss: 'For these things were done that the Scripture might be fulfilled: You shall not break a bone of him' },
        ],
      },
      {
        title: 'They shall look',
        body: 'Again another Scripture says, They shall look on him whom they pierced.',
        lines: [
          { form: 'Et iterum alia Scriptura dicit: Videbunt in quem transfixerunt', sound: 'et EE-teh-room AH-lee-ah skreep-TOO-rah DEE-cheet: vee-DEH-boont een kwem trahns-feek-SEH-roont', gloss: 'And again another Scripture says: They shall look on him whom they pierced' },
        ],
      },
      {
        title: 'Say it again',
        body: 'You shall not break a bone of him.',
        lines: [
          { form: 'Os non comminuetis ex eo', sound: 'ohs non kom-mee-NOO-eh-tees eks EH-oh', gloss: 'You shall not break a bone of him' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Os non comminuetis ex eo mean?', answer: 'You shall not break a bone of him. comminuetis is future.' },
      { prompt: 'What does Videbunt in quem transfixerunt mean?', answer: 'They shall look on him whom they pierced.' },
      { prompt: 'How do you say comminuetis and Videbunt?', answer: 'kom-mee-NOO-eh-tees. vee-DEH-boont.' },
    ],
  }
}

function theyLaidJesus(): CourseLesson {
  return {
    slug: 'they-laid-jesus',
    title: 'They laid Jesus',
    aim: 'Hear posuerunt Jesum as they laid Jesus.',
    practices: ['Joseph ab Arimathæa, Joseph of Arimathea', 'posuerunt Jesum, they laid Jesus'],
    passage: { reference: 'John 19:38–42', href: john19 },
    status: 'ready',
    notes: [
      {
        title: 'They laid Jesus',
        body: 'posuerunt is perfect. There, because of the Jews preparation, and because the tomb was close by, they laid Jesus. Joseph of Arimathea asked Pilate that he might take away the body of Jesus. Nicodemus also came, bringing a mixture of myrrh and aloes, about a hundred pounds. They bound the body in linen cloths with the spices, as the manner of the Jews is to bury. In the place where he was crucified there was a garden, and in the garden a new tomb in which no one had yet been laid.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'After these things Joseph of Arimathea asked Pilate that he might take away the body of Jesus. And Pilate gave leave.',
        lines: [
          { form: 'Post hæc autem rogavit Pilatum Joseph ab Arimathæa', sound: 'post hek OW-tem roh-GAH-veet pee-LAH-toom YOH-sef ahb ah-ree-mah-TEH-ah', gloss: 'And after these things Joseph of Arimathea asked Pilate', note: 'æ is eh.' },
          { form: 'ut tolleret corpus Jesu', sound: 'oot TOL-leh-ret KOR-poos YEH-soo', gloss: 'that he might take away the body of Jesus' },
          { form: 'Et permisit Pilatus. Venit ergo, et tulit corpus Jesu', sound: 'et PER-mee-seet pee-LAH-toos. VEH-neet ER-goh, et TOO-leet KOR-poos YEH-soo', gloss: 'And Pilate gave leave. He came therefore and took the body of Jesus' },
        ],
      },
      {
        title: 'The words',
        body: 'Nicodemus also came, who had come to Jesus by night at the first, bringing a mixture of myrrh and aloes, about a hundred pounds.',
        lines: [
          { form: 'Venit autem et Nicodemus, qui venerat ad Jesum nocte primum', sound: 'VEH-neet OW-tem et nee-KOH-deh-moos, kwee veh-NEH-raht ahd YEH-soom NOHK-teh PREE-moom', gloss: 'And Nicodemus also came, who had come to Jesus by night at the first' },
          { form: 'ferens mixturam myrrhæ et aloës, quasi libras centum', sound: 'FEH-rens meeks-TOO-rahm MEER-heh et AH-lohës, KWAH-see LEE-brahs CHEN-toom', gloss: 'bringing a mixture of myrrh and aloes, about a hundred pounds', note: 'æ is eh.' },
        ],
      },
      {
        title: 'They laid Jesus',
        body: 'They took the body of Jesus and bound it in linen cloths with the spices. In the garden was a new tomb. There they laid Jesus.',
        lines: [
          { form: 'Acceperunt ergo corpus Jesu, et ligaverunt illud linteis cum aromatibus', sound: 'aht-cheh-PEH-roont ER-goh KOR-poos YEH-soo, et lee-gah-VEH-roont EEL-lood LEEN-teh-ees koom ah-roh-MAH-tee-boos', gloss: 'They therefore took the body of Jesus and bound it in linen cloths with the spices', note: 'cc before e is t-ch.' },
          { form: 'et in horto monumentum novum, in quo nondum quisquam positus erat', sound: 'et een HOR-toh moh-noo-MEN-toom NOH-voom, een kwoh NON-doom KWEES-kwahm POH-see-toos EH-raht', gloss: 'and in the garden a new tomb, in which no one had yet been laid' },
          { form: 'Ibi ergo propter parasceven Judæorum, quia juxta erat monumentum, posuerunt Jesum', sound: 'EE-bee ER-goh PROP-ter pah-rah-SHEH-ven yoo-deh-OH-room, KWEE-ah YOOKS-tah EH-raht moh-noo-MEN-toom, poh-soo-EH-roont YEH-soom', gloss: 'There therefore, because of the Jews preparation, and because the tomb was close by, they laid Jesus', note: 'sc before e is sh. æ is eh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'They laid Jesus.',
        lines: [
          { form: 'posuerunt Jesum', sound: 'poh-soo-EH-roont YEH-soom', gloss: 'they laid Jesus' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does posuerunt Jesum mean?', answer: 'They laid Jesus.' },
      { prompt: 'What does Joseph ab Arimathæa mean?', answer: 'Joseph of Arimathea.' },
      { prompt: 'How do you say Arimathæa and parasceven?', answer: 'ah-ree-mah-TEH-ah. æ is eh. pah-rah-SHEH-ven. sc before e is sh.' },
    ],
  }
}

function theyHaveTakenTheLord(): CourseLesson {
  return {
    slug: 'they-have-taken-the-lord',
    title: 'They have taken the Lord',
    aim: 'Hear Tulerunt Dominum de monumento as They have taken the Lord from the tomb.',
    practices: ['Una autem sabbati, On the first day of the week', 'Tulerunt Dominum de monumento, They have taken the Lord from the tomb'],
    passage: { reference: 'John 20:1–2', href: john20 },
    status: 'ready',
    notes: [
      {
        title: 'They have taken the Lord',
        body: 'Dominum is the object. They have taken the Lord from the tomb, and we do not know where they have laid him. Mary Magdalene came early, while it was still dark, and saw the stone taken away from the tomb. cum with essent sets the time: while the darkness still was.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'On the first day of the week, Mary Magdalene came early, while it was still dark, to the tomb, and saw the stone taken away.',
        lines: [
          { form: 'Una autem sabbati, Maria Magdalene venit mane, cum adhuc tenebræ essent, ad monumentum', sound: 'OO-nah OW-tem sahb-BAH-tee, MAH-ree-ah mahg-DAH-leh-neh VEH-neet MAH-neh, koom AHD-hook TEH-neh-breh EHS-sent, ahd moh-noo-MEN-toom', gloss: 'On the first day of the week Mary Magdalene came early, while it was still dark, to the tomb', note: 'æ is eh.' },
          { form: 'et vidit lapidem sublatum a monumento', sound: 'et VEE-deet LAH-pee-dem soob-LAH-toom ah moh-noo-MEN-toh', gloss: 'and saw the stone taken away from the tomb' },
        ],
      },
      {
        title: 'The words',
        body: 'She ran and came to Simon Peter and to the other disciple whom Jesus loved.',
        lines: [
          { form: 'Cucurrit ergo, et venit ad Simonem Petrum, et ad alium discipulum, quem amabat Jesus', sound: 'koo-KOOR-reet ER-goh, et VEH-neet ahd SEE-moh-nem PEH-troom, et ahd AH-lee-oom dee-SHEE-poo-loom, kwem ah-MAH-baht YEH-soos', gloss: 'She ran therefore and came to Simon Peter and to the other disciple whom Jesus loved', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'They have taken the Lord',
        body: 'She says to them, They have taken the Lord from the tomb, and we do not know where they have laid him.',
        lines: [
          { form: 'Tulerunt Dominum de monumento, et nescimus ubi posuerunt eum', sound: 'too-LEH-roont DOH-mee-noom deh moh-noo-MEN-toh, et neh-SHEE-moos OO-bee poh-soo-EH-roont EH-oom', gloss: 'They have taken the Lord from the tomb, and we do not know where they have laid him', note: 'sc before i is sh.', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'Say it again',
        body: 'They have taken the Lord from the tomb.',
        lines: [
          { form: 'Tulerunt Dominum de monumento', sound: 'too-LEH-roont DOH-mee-noom deh moh-noo-MEN-toh', gloss: 'They have taken the Lord from the tomb' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Tulerunt Dominum de monumento mean?', answer: 'They have taken the Lord from the tomb.' },
      { prompt: 'What does nescimus ubi posuerunt eum mean?', answer: 'We do not know where they have laid him.' },
      { prompt: 'How do you say tenebræ and nescimus?', answer: 'TEH-neh-breh. æ is eh. neh-SHEE-moos. sc before i is sh. The i is long.' },
    ],
  }
}

function theLinenCloths(): CourseLesson {
  return {
    slug: 'the-linen-cloths',
    title: 'The linen cloths',
    aim: 'Hear vidit posita linteamina as he saw the linen cloths lying.',
    practices: ['vidit posita linteamina, he saw the linen cloths lying', 'non tamen introivit, yet he did not go in'],
    passage: { reference: 'John 20:3–7', href: john20 },
    status: 'ready',
    notes: [
      {
        title: 'The linen cloths',
        body: 'linteamina are the linen cloths lying there. The other disciple ran ahead faster than Peter and came first to the tomb, and stooping down he saw the linen cloths lying, yet he did not go in. Peter went in and saw the linen cloths, and the napkin that had been on his head, not lying with the linen cloths, but folded apart in one place. citius is more quickly.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Peter and the other disciple went out and came to the tomb. The two ran together, and the other disciple ran ahead faster than Peter.',
        lines: [
          { form: 'Exiit ergo Petrus, et ille alius discipulus, et venerunt ad monumentum', sound: 'EK-see-eet ER-goh PEH-troos, et EEL-leh AH-lee-oos dee-SHEE-poo-loos, et veh-NEH-roont ahd moh-noo-MEN-toom', gloss: 'Peter therefore went out, and the other disciple, and they came to the tomb', note: 'sc before i is sh.' },
          { form: 'et ille alius discipulus præcucurrit citius Petro, et venit primus ad monumentum', sound: 'et EEL-leh AH-lee-oos dee-SHEE-poo-loos preh-koo-KOOR-reet CHEE-tsee-oos PEH-troh, et VEH-neet PREE-moos ahd moh-noo-MEN-toom', gloss: 'and the other disciple ran ahead faster than Peter, and came first to the tomb', note: 'æ is eh. sc before i is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'Stooping down, he saw the linen cloths lying, yet he did not go in. Simon Peter, following him, went in.',
        lines: [
          { form: 'Et cum se inclinasset, vidit posita linteamina: non tamen introivit', sound: 'et koom seh een-klee-NAHS-set, VEE-deet POH-see-tah leen-teh-AH-mee-nah: non TAH-men een-troh-EE-veet', gloss: 'And when he had stooped down, he saw the linen cloths lying, yet he did not go in' },
          { form: 'Venit ergo Simon Petrus sequens eum, et introivit in monumentum, et vidit linteamina posita', sound: 'VEH-neet ER-goh SEE-mon PEH-troos SEH-kwens EH-oom, et een-troh-EE-veet een moh-noo-MEN-toom, et VEE-deet leen-teh-AH-mee-nah POH-see-tah', gloss: 'Simon Peter therefore came following him, and went into the tomb, and saw the linen cloths lying' },
        ],
      },
      {
        title: 'The napkin',
        body: 'The napkin which had been on his head was not lying with the linen cloths, but folded apart in one place.',
        lines: [
          { form: 'et sudarium, quod fuerat super caput ejus, non cum linteaminibus positum, sed separatim involutum in unum locum', sound: 'et soo-DAH-ree-oom, kwod foo-EH-raht SOO-per KAH-poot EH-yoos, non koom leen-teh-ah-MEE-nee-boos POH-see-toom, sed seh-PAH-rah-teem een-voh-LOO-toom een OO-noom LOH-koom', gloss: 'and the napkin, which had been on his head, not lying with the linen cloths, but folded apart in one place' },
        ],
      },
      {
        title: 'Say it again',
        body: 'He saw the linen cloths lying.',
        lines: [
          { form: 'vidit posita linteamina', sound: 'VEE-deet POH-see-tah leen-teh-AH-mee-nah', gloss: 'he saw the linen cloths lying' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does vidit posita linteamina mean?', answer: 'He saw the linen cloths lying.' },
      { prompt: 'What does præcucurrit citius Petro mean?', answer: 'He ran ahead faster than Peter. citius is the comparative.' },
      { prompt: 'How do you say linteamina and sudarium?', answer: 'leen-teh-AH-mee-nah. soo-DAH-ree-oom.' },
    ],
  }
}

function heSawAndBelieved(): CourseLesson {
  return {
    slug: 'he-saw-and-believed',
    title: 'He saw and believed',
    aim: 'Hear et vidit, et credidit as and he saw, and believed.',
    practices: ['et vidit, et credidit, and he saw, and believed', 'nondum enim sciebant Scripturam, for they did not yet know the Scripture'],
    passage: { reference: 'John 20:8–10', href: john20 },
    status: 'ready',
    notes: [
      {
        title: 'He saw and believed',
        body: 'vidit and credidit are perfect. He saw, and he believed. They did not yet know the Scripture, that he must rise from the dead. Then the disciples went away again to their own home.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Then the other disciple, who had come first to the tomb, also went in, and he saw, and believed.',
        lines: [
          { form: 'Tunc ergo introivit et ille discipulus qui venerat primus ad monumentum: et vidit, et credidit', sound: 'toonk ER-goh een-troh-EE-veet et EEL-leh dee-SHEE-poo-loos kwee veh-NEH-raht PREE-moos ahd moh-noo-MEN-toom: et VEE-deet, et KREH-dee-deet', gloss: 'Then the other disciple also, who had come first to the tomb, went in, and he saw, and believed', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'For they did not yet know the Scripture, that he must rise from the dead.',
        lines: [
          { form: 'nondum enim sciebant Scripturam, quia oportebat eum a mortuis resurgere', sound: 'NON-doom EH-neem shee-EH-bahnt skreep-TOO-rahm, KWEE-ah oh-por-TEH-baht EH-oom ah MOR-too-ees reh-SOOR-jeh-reh', gloss: 'for they did not yet know the Scripture, that he must rise from the dead', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'To their own',
        body: 'The disciples went away again to their own home.',
        lines: [
          { form: 'Abierunt ergo iterum discipuli ad semetipsos', sound: 'ah-bee-EH-roont ER-goh EE-teh-room dee-SHEE-poo-lee ahd seh-meh-TEEP-sohs', gloss: 'The disciples therefore went away again to their own home', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'He saw, and believed.',
        lines: [
          { form: 'et vidit, et credidit', sound: 'et VEE-deet, et KREH-dee-deet', gloss: 'and he saw, and believed' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does et vidit, et credidit mean?', answer: 'And he saw, and believed.' },
      { prompt: 'What does nondum enim sciebant Scripturam mean?', answer: 'For they did not yet know the Scripture.' },
      { prompt: 'How do you say sciebant?', answer: 'shee-EH-bahnt. sc before i is sh.' },
    ],
  }
}

function whyDoYouWeep(): CourseLesson {
  return {
    slug: 'why-do-you-weep',
    title: 'Why do you weep',
    aim: 'Hear Mulier, quid ploras? as Woman, why do you weep?',
    practices: ['Mulier, quid ploras?, Woman, why do you weep?', 'Tulerunt Dominum meum, They have taken away my Lord'],
    passage: { reference: 'John 20:11–13', href: john20 },
    status: 'ready',
    notes: [
      {
        title: 'Why do you weep',
        body: 'quid ploras asks the reason for the weeping. Mary stood outside at the tomb, weeping. While she wept, she stooped and looked into the tomb, and saw two angels in white, sitting. They say to her, Woman, why do you weep? She says, Because they have taken away my Lord, and I do not know where they have laid him.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Mary stood outside at the tomb, weeping. While she wept, she stooped and looked into the tomb.',
        lines: [
          { form: 'Maria autem stabat ad monumentum foris, plorans', sound: 'MAH-ree-ah OW-tem STAH-baht ahd moh-noo-MEN-toom FOH-rees, PLOH-rahns', gloss: 'And Mary stood outside at the tomb, weeping' },
          { form: 'Dum ergo fleret, inclinavit se, et prospexit in monumentum', sound: 'doom ER-goh FLEH-ret, een-klee-NAH-veet seh, et prohs-PEK-seet een moh-noo-MEN-toom', gloss: 'While therefore she wept, she stooped down and looked into the tomb' },
        ],
      },
      {
        title: 'The words',
        body: 'She saw two angels in white, sitting, one at the head and one at the feet, where the body of Jesus had lain.',
        lines: [
          { form: 'et vidit duos angelos in albis sedentes, unum ad caput, et unum ad pedes, ubi positum fuerat corpus Jesu', sound: 'et VEE-deet DOO-ohs AHN-jeh-lohs een AHL-bees seh-DEN-tehs, OO-noom ahd KAH-poot, et OO-noom ahd PEH-dehs, OO-bee POH-see-toom foo-EH-raht KOR-poos YEH-soo', gloss: 'and she saw two angels in white sitting, one at the head and one at the feet, where the body of Jesus had lain', note: 'g before e is j.', href: '/lexicon/L0036' },
        ],
      },
      {
        title: 'Why do you weep',
        body: 'They say to her, Woman, why do you weep? Because they have taken away my Lord, and I do not know where they have laid him.',
        lines: [
          { form: 'Dicunt ei illi: Mulier, quid ploras?', sound: 'DEE-koont EH-ee EEL-lee: MOO-lee-er, kweed PLOH-rahs?', gloss: 'They say to her: Woman, why do you weep?' },
          { form: 'Quia tulerunt Dominum meum: et nescio ubi posuerunt eum', sound: 'KWEE-ah too-LEH-roont DOH-mee-noom MEH-oom: et NEH-shee-oh OO-bee poh-soo-EH-roont EH-oom', gloss: 'Because they have taken away my Lord, and I do not know where they have laid him', note: 'sc before i is sh.', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Woman, why do you weep?',
        lines: [
          { form: 'Mulier, quid ploras?', sound: 'MOO-lee-er, kweed PLOH-rahs?', gloss: 'Woman, why do you weep?' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Mulier, quid ploras? mean?', answer: 'Woman, why do you weep?' },
      { prompt: 'What does Tulerunt Dominum meum mean?', answer: 'They have taken away my Lord.' },
      { prompt: 'How do you say ploras and angelos?', answer: 'PLOH-rahs. AHN-jeh-lohs. g before e is j.' },
    ],
  }
}

function mary(): CourseLesson {
  return {
    slug: 'mary',
    title: 'Mary',
    aim: 'Hear Dicit ei Jesus: Maria as Jesus says to her: Mary.',
    practices: ['Mulier, quid ploras? quem quæris?, Woman, why do you weep? whom do you seek?', 'Dicit ei Jesus: Maria, Jesus says to her: Mary'],
    passage: { reference: 'John 20:14–16', href: john20 },
    status: 'ready',
    notes: [
      {
        title: 'Mary',
        body: 'Maria is her name, spoken. She turned and saw Jesus standing, and did not know that it was Jesus. He says, Woman, why do you weep? Whom do you seek? She, thinking that he was the gardener, says, Sir, if you have taken him away, tell me where you have laid him. Jesus says to her, Mary. She turned and says to him, Rabboni, which means Master.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When she had said these things, she turned and saw Jesus standing, and she did not know that it was Jesus.',
        lines: [
          { form: 'Hæc cum dixisset, conversa est retrorsum, et vidit Jesum stantem', sound: 'hek koom deek-SEES-set, kon-VER-sah est reh-TROR-soom, et VEE-deet YEH-soom STAHN-tem', gloss: 'When she had said these things, she turned back and saw Jesus standing' },
          { form: 'et non sciebat quia Jesus est', sound: 'et non shee-EH-baht KWEE-ah YEH-soos est', gloss: 'and she did not know that it was Jesus', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'Woman, why do you weep? Whom do you seek? She, supposing him to be the gardener, asks where he has laid him.',
        lines: [
          { form: 'Dicit ei Jesus: Mulier, quid ploras? quem quæris?', sound: 'DEE-cheet EH-ee YEH-soos: MOO-lee-er, kweed PLOH-rahs? kwem KWEH-rees?', gloss: 'Jesus says to her: Woman, why do you weep? whom do you seek?', note: 'æ is eh.' },
          { form: 'Illa existimans quia hortulanus esset, dicit ei', sound: 'EEL-lah ek-SEES-tee-mahns KWEE-ah hor-TOO-lah-noos EHS-set, DEE-cheet EH-ee', gloss: 'She, supposing that he was the gardener, says to him' },
          { form: 'Domine, si tu sustulisti eum, dicito mihi ubi posuisti eum, et ego eum tollam', sound: 'DOH-mee-neh, see too soos-too-LEES-tee EH-oom, DEE-chee-toh MEE-hee OO-bee poh-soo-EES-tee EH-oom, et EH-goh EH-oom TOL-lahm', gloss: 'Sir, if you have taken him away, tell me where you have laid him, and I will take him away', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'Mary',
        body: 'Jesus says to her, Mary. She turned and says, Rabboni, which means Master.',
        lines: [
          { form: 'Dicit ei Jesus: Maria', sound: 'DEE-cheet EH-ee YEH-soos: MAH-ree-ah', gloss: 'Jesus says to her: Mary' },
          { form: 'Conversa illa, dicit ei: Rabboni (quod dicitur Magister)', sound: 'kon-VER-sah EEL-lah, DEE-cheet EH-ee: RAHB-boh-nee (kwod DEE-chee-toor mah-JEES-ter)', gloss: 'She turned and says to him: Rabboni (which means Master)' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Mary.',
        lines: [
          { form: 'Dicit ei Jesus: Maria', sound: 'DEE-cheet EH-ee YEH-soos: MAH-ree-ah', gloss: 'Jesus says to her: Mary' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Dicit ei Jesus: Maria mean?', answer: 'Jesus says to her: Mary.' },
      { prompt: 'What does quem quæris? mean?', answer: 'Whom do you seek?' },
      { prompt: 'How do you say quæris and sciebat?', answer: 'KWEH-rees. æ is eh. shee-EH-baht. sc before i is sh.' },
    ],
  }
}

function doNotTouchMe(): CourseLesson {
  return {
    slug: 'do-not-touch-me',
    title: 'Do not touch me',
    aim: 'Hear Noli me tangere as Do not touch me.',
    practices: ['Noli me tangere, Do not touch me', 'Ascendo ad Patrem meum, et Patrem vestrum, I ascend to my Father and your Father'],
    passage: { reference: 'John 20:17–18', href: john20 },
    status: 'ready',
    notes: [
      {
        title: 'Do not touch me',
        body: 'Noli with the infinitive is the prohibition: do not touch me. He has not yet ascended to his Father. She is to go to his brethren and say, I ascend to my Father and your Father, my God and your God. Mary Magdalene came announcing to the disciples, I have seen the Lord.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Jesus says to her, Do not touch me, for I have not yet ascended to my Father.',
        lines: [
          { form: 'Dicit ei Jesus: Noli me tangere, nondum enim ascendi ad Patrem meum', sound: 'DEE-cheet EH-ee YEH-soos: NOH-lee meh TAHN-jeh-reh, NON-doom EH-neem ah-SHEN-dee ahd PAH-trem MEH-oom', gloss: 'Jesus says to her: Do not touch me, for I have not yet ascended to my Father', note: 'g before e is j.', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'The words',
        body: 'Go to my brethren and say to them, I ascend to my Father and your Father, my God and your God.',
        lines: [
          { form: 'vade autem ad fratres meos, et dic eis', sound: 'VAH-deh OW-tem ahd FRAH-trehs MEH-ohs, et deek EH-ees', gloss: 'but go to my brethren and say to them' },
          { form: 'Ascendo ad Patrem meum, et Patrem vestrum, Deum meum, et Deum vestrum', sound: 'ah-SHEN-doh ahd PAH-trem MEH-oom, et PAH-trem VEHS-troom, DEH-oom MEH-oom, et DEH-oom VEHS-troom', gloss: 'I ascend to my Father and your Father, my God and your God', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'I have seen the Lord',
        body: 'Mary Magdalene came announcing to the disciples that she had seen the Lord, and that he had said these things to her.',
        lines: [
          { form: 'Venit Maria Magdalene annuntians discipulis: Quia vidi Dominum, et hæc dixit mihi', sound: 'VEH-neet MAH-ree-ah mahg-DAH-leh-neh ahn-NOON-tsee-ahns dee-SHEE-poo-lees: KWEE-ah VEE-dee DOH-mee-noom, et hek DEEK-seet MEE-hee', gloss: 'Mary Magdalene came announcing to the disciples: I have seen the Lord, and he said these things to me', note: 'sc before i is sh.', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Do not touch me.',
        lines: [
          { form: 'Noli me tangere', sound: 'NOH-lee meh TAHN-jeh-reh', gloss: 'Do not touch me' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Noli me tangere mean?', answer: 'Do not touch me. Noli with the infinitive is the prohibition.' },
      { prompt: 'What does Ascendo ad Patrem meum, et Patrem vestrum mean?', answer: 'I ascend to my Father and your Father.' },
      { prompt: 'How do you say tangere and Ascendo?', answer: 'TAHN-jeh-reh. g before e is j. ah-SHEN-doh. sc before e is sh.' },
    ],
  }
}

function peaceToYou(): CourseLesson {
  return {
    slug: 'peace-to-you',
    title: 'Peace to you',
    aim: 'Hear Pax vobis as Peace to you.',
    practices: ['Pax vobis, Peace to you', 'Accipite Spiritum Sanctum, Receive the Holy Spirit'],
    passage: { reference: 'John 20:19–23', href: john20 },
    status: 'ready',
    notes: [
      {
        title: 'Peace to you',
        body: 'Pax vobis is the greeting. Peace to you. He says it again. As the Father has sent him, he also sends them. He breathed on them and said, Receive the Holy Spirit. Whose sins you forgive, they are forgiven them. Whose sins you retain, they are retained. The doors were shut where the disciples were gathered, for fear of the Jews.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When it was late that day, the first of the week, and the doors were shut where the disciples were gathered for fear of the Jews, Jesus came and stood in the midst and said, Peace to you.',
        lines: [
          { form: 'et fores essent clausæ, ubi erant discipuli congregati propter metum Judæorum', sound: 'et FOH-rehs EHS-sent KLOW-seh, OO-bee EH-rahnt dee-SHEE-poo-lee kon-greh-GAH-tee PROP-ter MEH-toom yoo-deh-OH-room', gloss: 'and the doors were shut, where the disciples were gathered for fear of the Jews', note: 'æ is eh. sc before i is sh.' },
          { form: 'venit Jesus, et stetit in medio, et dixit eis: Pax vobis', sound: 'VEH-neet YEH-soos, et STEH-teet een MEH-dee-oh, et DEEK-seet EH-ees: pahks VOH-bees', gloss: 'Jesus came and stood in the midst and said to them: Peace to you', href: '/lexicon/L0035' },
        ],
      },
      {
        title: 'The words',
        body: 'He showed them his hands and his side. The disciples rejoiced at the sight of the Lord. He said again, Peace to you. As the Father has sent me, I also send you.',
        lines: [
          { form: 'ostendit eis manus et latus. Gavisi sunt ergo discipuli, viso Domino', sound: 'ohs-TEN-deet EH-ees MAH-noos et LAH-toos. GAH-vee-see soont ER-goh dee-SHEE-poo-lee, VEE-soh DOH-mee-noh', gloss: 'he showed them his hands and his side. The disciples therefore rejoiced at the sight of the Lord', note: 'sc before i is sh.', href: '/lexicon/L0019' },
          { form: 'Dixit ergo eis iterum: Pax vobis. Sicut misit me Pater, et ego mitto vos', sound: 'DEEK-seet ER-goh EH-ees EE-teh-room: pahks VOH-bees. SEE-koot MEE-seet meh PAH-ter, et EH-goh MEET-toh vohs', gloss: 'He said therefore to them again: Peace to you. As the Father has sent me, I also send you', href: '/lexicon/L0031' },
        ],
      },
      {
        title: 'Receive the Holy Spirit',
        body: 'He breathed on them. Whose sins you forgive are forgiven. Whose you retain are retained.',
        lines: [
          { form: 'insufflavit, et dixit eis: Accipite Spiritum Sanctum', sound: 'een-soof-FLAH-veet, et DEEK-seet EH-ees: aht-CHEE-pee-teh SPEE-ree-toom SAHNK-toom', gloss: 'he breathed on them and said to them: Receive the Holy Spirit', note: 'cc before i is t-ch.', href: '/lexicon/L0015' },
          { form: 'quorum remiseritis peccata, remittuntur eis', sound: 'KWOH-room reh-mee-seh-REE-tees pek-KAH-tah, reh-meet-TOON-toor EH-ees', gloss: 'whose sins you forgive, they are forgiven them', href: '/lexicon/L0023' },
          { form: 'et quorum retinueritis, retenta sunt', sound: 'et KWOH-room reh-tsee-noo-EH-ree-tees, reh-TEN-tah soont', gloss: 'and whose you retain, they are retained' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Peace to you.',
        lines: [
          { form: 'Pax vobis', sound: 'pahks VOH-bees', gloss: 'Peace to you' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Pax vobis mean?', answer: 'Peace to you.' },
      { prompt: 'What does Accipite Spiritum Sanctum mean?', answer: 'Receive the Holy Spirit.' },
      { prompt: 'How do you say Spiritum and peccata?', answer: 'SPEE-ree-toom. pek-KAH-tah.' },
    ],
  }
}

function unlessISee(): CourseLesson {
  return {
    slug: 'unless-i-see',
    title: 'Unless I see',
    aim: 'Hear Nisi videro, non credam as Unless I see, I will not believe.',
    practices: ['Vidimus Dominum, We have seen the Lord', 'Nisi videro, non credam, Unless I see, I will not believe'],
    passage: { reference: 'John 20:24–25', href: john20 },
    status: 'ready',
    notes: [
      {
        title: 'Unless I see',
        body: 'videro is future perfect, and credam is future. Unless I see the print of the nails in his hands, and put my finger into the place of the nails, and put my hand into his side, I will not believe. Thomas, one of the twelve, called Didymus, was not with them when Jesus came. The other disciples said, We have seen the Lord.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Thomas, one of the twelve, called Didymus, was not with them when Jesus came.',
        lines: [
          { form: 'Thomas autem unus ex duodecim, qui dicitur Didymus, non erat cum eis quando venit Jesus', sound: 'TOH-mahs OW-tem OO-noos eks doo-OH-deh-cheem, kwee DEE-chee-toor DEE-dee-moos, non EH-raht koom EH-ees KWAHN-doh VEH-neet YEH-soos', gloss: 'But Thomas, one of the twelve, who is called Didymus, was not with them when Jesus came' },
        ],
      },
      {
        title: 'The words',
        body: 'The other disciples said to him, We have seen the Lord.',
        lines: [
          { form: 'Dixerunt ergo ei alii discipuli: Vidimus Dominum', sound: 'deek-SEH-roont ER-goh EH-ee AH-lee-ee dee-SHEE-poo-lee: VEE-dee-moos DOH-mee-noom', gloss: 'The other disciples therefore said to him: We have seen the Lord', note: 'sc before i is sh.', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'Unless I see',
        body: 'Unless he sees and puts his finger and his hand there, he will not believe.',
        lines: [
          { form: 'Nisi videro in manibus ejus fixuram clavorum, et mittam digitum meum in locum clavorum, et mittam manum meam in latus ejus, non credam', sound: 'NEE-see VEE-deh-roh een MAH-nee-boos EH-yoos feek-SOO-rahm klah-VOH-room, et MEET-tahm DEE-jee-toom MEH-oom een LOH-koom klah-VOH-room, et MEET-tahm MAH-noom MEH-ahm een LAH-toos EH-yoos, non KREH-dahm', gloss: 'Unless I see in his hands the print of the nails, and put my finger into the place of the nails, and put my hand into his side, I will not believe' },
        ],
      },
      {
        title: 'Say it again',
        body: 'I will not believe.',
        lines: [
          { form: 'non credam', sound: 'non KREH-dahm', gloss: 'I will not believe' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Nisi videro, non credam mean?', answer: 'Unless I see, I will not believe. videro is future perfect, and credam is future.' },
      { prompt: 'What does Vidimus Dominum mean?', answer: 'We have seen the Lord.' },
      { prompt: 'How do you say videro and credam?', answer: 'VEE-deh-roh. KREH-dahm.' },
    ],
  }
}

function myLordAndMyGod(): CourseLesson {
  return {
    slug: 'my-lord-and-my-god',
    title: 'My Lord and my God',
    aim: 'Hear Dominus meus et Deus meus as My Lord and my God.',
    practices: ['Dominus meus et Deus meus, My Lord and my God', 'beati qui non viderunt, et crediderunt, blessed are they who have not seen, and have believed'],
    passage: { reference: 'John 20:26–29', href: john20 },
    status: 'ready',
    notes: [
      {
        title: 'My Lord and my God',
        body: 'Dominus and Deus are what Thomas says. My Lord and my God. Jesus came, the doors being shut, and stood in the midst, and said, Peace to you. He says to Thomas, Put your finger here, and see my hands, and bring your hand and put it into my side, and be not faithless but believing. Because you have seen me, Thomas, you have believed. Blessed are they who have not seen and have believed.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'After eight days the disciples were again inside, and Thomas with them. Jesus came, the doors being shut, and stood in the midst, and said, Peace to you.',
        lines: [
          { form: 'Et post dies octo, iterum erant discipuli ejus intus, et Thomas cum eis', sound: 'et post DEE-ehs OK-toh, EE-teh-room EH-rahnt dee-SHEE-poo-lee EH-yoos EEN-toos, et TOH-mahs koom EH-ees', gloss: 'And after eight days his disciples were again inside, and Thomas with them', note: 'sc before i is sh.' },
          { form: 'Venit Jesus januis clausis, et stetit in medio, et dixit: Pax vobis', sound: 'VEH-neet YEH-soos YAH-noo-ees KLOW-sees, et STEH-teet een MEH-dee-oh, et DEEK-seet: pahks VOH-bees', gloss: 'Jesus came, the doors being shut, and stood in the midst, and said: Peace to you', href: '/lexicon/L0035' },
        ],
      },
      {
        title: 'The words',
        body: 'Then he says to Thomas, Bring your finger here, and see my hands, and be not faithless, but believing.',
        lines: [
          { form: 'Deinde dicit Thomæ: Infer digitum tuum huc, et vide manus meas', sound: 'deh-EEN-deh DEE-cheet TOH-meh: EEN-fer DEE-jee-toom TOO-oom hook, et VEE-deh MAH-noos MEH-ahs', gloss: 'Then he says to Thomas: Bring your finger here, and see my hands', note: 'æ is eh.' },
          { form: 'et noli esse incredulus, sed fidelis', sound: 'et NOH-lee ES-seh een-KREH-doo-loos, sed FEE-deh-lees', gloss: 'and be not faithless, but believing' },
        ],
      },
      {
        title: 'My Lord and my God',
        body: 'Thomas answered, My Lord and my God. Jesus says, Because you have seen me, you have believed. Blessed are they who have not seen and have believed.',
        lines: [
          { form: 'Respondit Thomas, et dixit ei: Dominus meus et Deus meus', sound: 'rehs-PON-deet TOH-mahs, et DEEK-seet EH-ee: DOH-mee-noos MEH-oos et DEH-oos MEH-oos', gloss: 'Thomas answered and said to him: My Lord and my God', href: '/lexicon/L0019' },
          { form: 'Quia vidisti me, Thoma, credidisti: beati qui non viderunt, et crediderunt', sound: 'KWEE-ah vee-DEES-tee meh, TOH-mah, kreh-dee-DEES-tee: beh-AH-tee kwee non vee-DEH-roont, et kreh-dee-DEH-roont', gloss: 'Because you have seen me, Thomas, you have believed: blessed are they who have not seen, and have believed' },
        ],
      },
      {
        title: 'Say it again',
        body: 'My Lord and my God.',
        lines: [
          { form: 'Dominus meus et Deus meus', sound: 'DOH-mee-noos MEH-oos et DEH-oos MEH-oos', gloss: 'My Lord and my God', href: '/lexicon/L0020' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Dominus meus et Deus meus mean?', answer: 'My Lord and my God.' },
      { prompt: 'What does beati qui non viderunt, et crediderunt mean?', answer: 'Blessed are they who have not seen, and have believed.' },
      { prompt: 'How do you say Deus and Thomæ?', answer: 'DEH-oos. TOH-meh. æ is eh.' },
    ],
  }
}

function theseAreWritten(): CourseLesson {
  return {
    slug: 'these-are-written',
    title: 'These are written',
    aim: 'Hear Hæc autem scripta sunt ut credatis as These are written that you may believe.',
    practices: ['ut credatis, quia Jesus est Christus Filius Dei, that you may believe that Jesus is the Christ, the Son of God', 'vitam habeatis in nomine ejus, you may have life in his name'],
    passage: { reference: 'John 20:30–31', href: john20 },
    status: 'ready',
    notes: [
      {
        title: 'That you may believe',
        body: 'ut credatis names why these things are written: that you may believe that Jesus is the Christ, the Son of God, and that believing you may have life in his name. Jesus did many other signs in the sight of his disciples, which are not written in this book.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Jesus did many other signs also in the sight of his disciples, which are not written in this book.',
        lines: [
          { form: 'Multa quidem et alia signa fecit Jesus in conspectu discipulorum suorum, quæ non sunt scripta in libro hoc', sound: 'MOOL-tah KWEE-dem et AH-lee-ah SEE-nyah FEH-cheet YEH-soos een kons-PEK-too dee-shee-poo-LOH-room soo-OH-room, kweh non soont SKREEP-tah een LEE-broh hok', gloss: 'Many other signs also Jesus did in the sight of his disciples, which are not written in this book', note: 'gn is ny. æ is eh. sc before i is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'These are written that you may believe that Jesus is the Christ, the Son of God.',
        lines: [
          { form: 'Hæc autem scripta sunt ut credatis, quia Jesus est Christus Filius Dei', sound: 'hek OW-tem SKREEP-tah soont oot kreh-DAH-tees, KWEE-ah YEH-soos est KREE-stoos FEE-lee-oos DEH-ee', gloss: 'But these are written that you may believe that Jesus is the Christ, the Son of God', href: '/lexicon/L0021' },
        ],
      },
      {
        title: 'Life in his name',
        body: 'And that believing you may have life in his name.',
        lines: [
          { form: 'et ut credentes, vitam habeatis in nomine ejus', sound: 'et oot kreh-DEN-tehs, VEE-tahm hah-beh-AH-tees een NOH-mee-neh EH-yoos', gloss: 'and that believing you may have life in his name' },
          { form: 'Filius Dei', sound: 'FEE-lee-oos DEH-ee', gloss: 'the Son of God', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'Say it again',
        body: 'That you may believe.',
        lines: [
          { form: 'scripta sunt ut credatis', sound: 'SKREEP-tah soont oot kreh-DAH-tees', gloss: 'they are written that you may believe' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does scripta sunt ut credatis mean?', answer: 'They are written that you may believe.' },
      { prompt: 'What does Jesus est Christus Filius Dei mean?', answer: 'Jesus is the Christ, the Son of God.' },
      { prompt: 'How do you say Christus and Filius?', answer: 'KREES-toos. FEE-lee-oos.' },
    ],
  }
}

function iGoFishing(): CourseLesson {
  return {
    slug: 'i-go-fishing',
    title: 'I go fishing',
    aim: 'Hear Vado piscari as I go to fish.',
    practices: ['Vado piscari, I go to fish', 'Venimus et nos tecum, We also come with you'],
    passage: { reference: 'John 21:1–3', href: john21 },
    status: 'ready',
    notes: [
      {
        title: 'I go to fish',
        body: 'piscari is the infinitive. I go to fish. They say, We also come with you. They went out and got into the boat, and that night they caught nothing. Jesus manifested himself again to the disciples at the sea of Tiberias. There were together Simon Peter, and Thomas called Didymus, and Nathanael of Cana of Galilee, and the sons of Zebedee, and two others of his disciples.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'After this Jesus manifested himself again to the disciples at the sea of Tiberias. He manifested himself thus.',
        lines: [
          { form: 'Postea manifestavit se iterum Jesus discipulis ad mare Tiberiadis', sound: 'POHS-teh-ah mah-nee-fehs-TAH-veet seh EE-teh-room YEH-soos dee-SHEE-poo-lees ahd MAH-reh tee-beh-REE-ah-dees', gloss: 'After this Jesus manifested himself again to the disciples at the sea of Tiberias', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'There were together Simon Peter, Thomas, Nathanael, the sons of Zebedee, and two others of his disciples.',
        lines: [
          { form: 'erant simul Simon Petrus, et Thomas, qui dicitur Didymus, et Nathanaël, qui erat a Cana Galilææ', sound: 'EH-rahnt SEE-mool SEE-mon PEH-troos, et TOH-mahs, kwee DEE-chee-toor DEE-dee-moos, et NAH-tah-nahël, kwee EH-raht ah KAH-nah gah-lee-LEH-eh', gloss: 'there were together Simon Peter, and Thomas who is called Didymus, and Nathanael who was of Cana of Galilee', note: 'æ is eh.' },
          { form: 'et filii Zebedæi, et alii ex discipulis ejus duo', sound: 'et FEE-lee-ee dzeh-beh-DEH-ee, et AH-lee-ee eks dee-SHEE-poo-lees EH-yoos DOO-oh', gloss: 'and the sons of Zebedee, and two others of his disciples', note: 'æ is eh. sc before i is sh.', href: '/lexicon/L0032' },
        ],
      },
      {
        title: 'I go to fish',
        body: 'Simon Peter says, I go to fish. They say, We also come with you. That night they caught nothing.',
        lines: [
          { form: 'Dicit eis Simon Petrus: Vado piscari', sound: 'DEE-cheet EH-ees SEE-mon PEH-troos: VAH-doh PEES-kah-ree', gloss: 'Simon Peter says to them: I go to fish' },
          { form: 'Dicunt ei: Venimus et nos tecum', sound: 'DEE-koont EH-ee: VEH-nee-moos et nohs TEH-koom', gloss: 'They say to him: We also come with you' },
          { form: 'Et exierunt, et ascenderunt in navim: et illa nocte nihil prendiderunt', sound: 'et ek-see-EH-roont, et ah-shen-DEH-roont een NAH-veem: et EEL-lah NOHK-teh NEE-heel pren-dee-DEH-roont', gloss: 'And they went out and got into a boat, and that night they caught nothing', note: 'sc before e is sh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'I go to fish.',
        lines: [
          { form: 'Vado piscari', sound: 'VAH-doh PEES-kah-ree', gloss: 'I go to fish' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Vado piscari mean?', answer: 'I go to fish. piscari is the infinitive.' },
      { prompt: 'What does Venimus et nos tecum mean?', answer: 'We also come with you.' },
      { prompt: 'How do you say piscari and Galilææ?', answer: 'PEES-kah-ree. gah-lee-LEH-eh. æ is eh.' },
    ],
  }
}

function castTheNet(): CourseLesson {
  return {
    slug: 'cast-the-net',
    title: 'Cast the net',
    aim: 'Hear Mittite in dexteram navigii rete as Cast the net on the right side of the boat.',
    practices: ['numquid pulmentarium habetis?, have you any meat?', 'Mittite in dexteram navigii rete, et invenietis, Cast the net on the right side of the boat, and you shall find'],
    passage: { reference: 'John 21:4–6', href: john21 },
    status: 'ready',
    notes: [
      {
        title: 'Cast the net',
        body: 'Mittite is the command. invenietis is future: you shall find. Cast the net on the right side of the boat. They cast, and now they were not able to draw it for the multitude of fish. Morning having come, Jesus stood on the shore. The disciples did not know that it was Jesus. Children, have you any meat? They answered, No.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When morning had come, Jesus stood on the shore. The disciples did not know that it was Jesus.',
        lines: [
          { form: 'Mane autem facto stetit Jesus in littore', sound: 'MAH-neh OW-tem FAHK-toh STEH-teet YEH-soos een LEET-toh-reh', gloss: 'When morning had come, Jesus stood on the shore' },
          { form: 'non tamen cognoverunt discipuli quia Jesus est', sound: 'non TAH-men koh-nyoh-VEH-roont dee-SHEE-poo-lee KWEE-ah YEH-soos est', gloss: 'yet the disciples did not know that it was Jesus', note: 'gn is ny. sc before i is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'Children, have you any meat? They answered him, No.',
        lines: [
          { form: 'Dixit ergo eis Jesus: Pueri, numquid pulmentarium habetis?', sound: 'DEEK-seet ER-goh EH-ees YEH-soos: POO-eh-ree, NOOM-kweed pool-men-TAH-ree-oom HAH-beh-tees?', gloss: 'Jesus therefore said to them: Children, have you any meat?' },
          { form: 'Responderunt ei: Non', sound: 'rehs-pon-DEH-roont EH-ee: non', gloss: 'They answered him: No' },
        ],
      },
      {
        title: 'Cast the net',
        body: 'Cast the net on the right side of the boat, and you shall find. They cast, and were not able to draw it for the multitude of fish.',
        lines: [
          { form: 'Mittite in dexteram navigii rete, et invenietis', sound: 'MEET-tee-teh een deks-TEH-rahm nah-VEE-jee-ee REH-teh, et een-veh-NEE-eh-tees', gloss: 'Cast the net on the right side of the boat, and you shall find' },
          { form: 'Miserunt ergo: et jam non valebant illud trahere præ multitudine piscium', sound: 'mee-SEH-roont ER-goh: et yahm non vah-LEH-bahnt EEL-lood TRAH-heh-reh preh mool-tee-TOO-dee-neh PEE-shee-oom', gloss: 'They cast therefore, and now they were not able to draw it for the multitude of fish', note: 'æ is eh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Cast the net.',
        lines: [
          { form: 'Mittite in dexteram navigii rete, et invenietis', sound: 'MEET-tee-teh een deks-TEH-rahm nah-VEE-jee-ee REH-teh, et een-veh-NEE-eh-tees', gloss: 'Cast the net on the right side of the boat, and you shall find' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Mittite in dexteram navigii rete, et invenietis mean?', answer: 'Cast the net on the right side of the boat, and you shall find. Mittite is the command, and invenietis is future.' },
      { prompt: 'What does numquid pulmentarium habetis? mean?', answer: 'Have you any meat?' },
      { prompt: 'How do you say invenietis and præ?', answer: 'een-veh-NEE-eh-tees. The stressed i keeps t. preh. æ is eh.' },
    ],
  }
}

function itIsTheLord(): CourseLesson {
  return {
    slug: 'it-is-the-lord',
    title: 'It is the Lord',
    aim: 'Hear Dominus est as It is the Lord.',
    practices: ['Dominus est, It is the Lord', 'et misit se in mare, and he cast himself into the sea'],
    passage: { reference: 'John 21:7–8', href: john21 },
    status: 'ready',
    notes: [
      {
        title: 'It is the Lord',
        body: 'Dominus est is what the disciple whom Jesus loved says to Peter. It is the Lord. When Simon Peter heard that it was the Lord, he girt his coat about him, for he was naked, and cast himself into the sea. The other disciples came in the boat, for they were not far from land, about two hundred cubits, dragging the net of fish.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'That disciple whom Jesus loved says to Peter, It is the Lord.',
        lines: [
          { form: 'Dixit ergo discipulus ille, quem diligebat Jesus, Petro: Dominus est', sound: 'DEEK-seet ER-goh dee-SHEE-poo-loos EEL-leh, kwem dee-lee-JEH-baht YEH-soos, PEH-troh: DOH-mee-noos est', gloss: 'That disciple whom Jesus loved therefore said to Peter: It is the Lord', note: 'sc before i is sh.', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'The words',
        body: 'When Simon Peter heard that it was the Lord, he girt his coat about him, for he was naked, and cast himself into the sea.',
        lines: [
          { form: 'Simon Petrus cum audisset quia Dominus est, tunica succinxit se (erat enim nudus) et misit se in mare', sound: 'SEE-mon PEH-troos koom ow-DEES-set KWEE-ah DOH-mee-noos est, TOO-nee-kah soot-CHEENK-seet seh (EH-raht EH-neem NOO-doos) et MEE-seet seh een MAH-reh', gloss: 'When Simon Peter heard that it was the Lord, he girt his coat about him (for he was naked) and cast himself into the sea', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'The other disciples',
        body: 'The other disciples came in the boat, dragging the net of fish. They were not far from land, about two hundred cubits.',
        lines: [
          { form: 'Alii autem discipuli navigio venerunt (non enim longe erant a terra, sed quasi cubitis ducentis), trahentes rete piscium', sound: 'AH-lee-ee OW-tem dee-SHEE-poo-lee nah-VEE-jee-oh veh-NEH-roont (non EH-neem LON-jeh EH-rahnt ah TER-rah, sed KWAH-see koo-BEE-tees doo-CHEN-tees), trah-HEN-tehs REH-teh PEE-shee-oom', gloss: 'But the other disciples came in the boat (for they were not far from land, but about two hundred cubits), dragging the net of fish', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'It is the Lord.',
        lines: [
          { form: 'Dominus est', sound: 'DOH-mee-noos est', gloss: 'It is the Lord' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Dominus est mean?', answer: 'It is the Lord.' },
      { prompt: 'What does et misit se in mare mean?', answer: 'And he cast himself into the sea.' },
      { prompt: 'How do you say Dominus and discipulus?', answer: 'DOH-mee-noos. dee-SHEE-poo-loos. sc before i is sh.' },
    ],
  }
}

function aHundredFiftyThree(): CourseLesson {
  return {
    slug: 'a-hundred-fifty-three',
    title: 'A hundred and fifty-three',
    aim: 'Hear centum quinquaginta tribus as a hundred and fifty-three.',
    practices: ['centum quinquaginta tribus, a hundred and fifty-three', 'non est scissum rete, the net was not broken'],
    passage: { reference: 'John 21:9–11', href: john21 },
    status: 'ready',
    notes: [
      {
        title: 'A hundred and fifty-three',
        body: 'tribus is ablative with the number of the fish: full of great fish, a hundred and fifty-three. Though there were so many, the net was not broken. When they had come down to land, they saw a fire of coals there, and a fish laid on it, and bread. Bring of the fish which you have now caught.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When they had come down to land, they saw a fire of coals laid, and a fish laid on it, and bread.',
        lines: [
          { form: 'Ut ergo descenderunt in terram, viderunt prunas positas, et piscem superpositum, et panem', sound: 'oot ER-goh deh-shen-DEH-roont een TER-rahm, vee-DEH-roont PROO-nahs POH-see-tahs, et PEE-shem soo-per-POH-see-toom, et PAH-nem', gloss: 'When therefore they had come down to land, they saw a fire of coals laid, and a fish laid on it, and bread', note: 'sc before e is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'Jesus says to them, Bring of the fish which you have now caught.',
        lines: [
          { form: 'Dicit eis Jesus: Afferte de piscibus, quos prendidistis nunc', sound: 'DEE-cheet EH-ees YEH-soos: ahf-FER-teh deh PEE-shee-boos, kwohs pren-dee-DEES-tees noonk', gloss: 'Jesus says to them: Bring of the fish which you have now caught' },
        ],
      },
      {
        title: 'A hundred and fifty-three',
        body: 'Simon Peter went up and drew the net to land, full of great fish, a hundred and fifty-three. Though there were so many, the net was not broken.',
        lines: [
          { form: 'Ascendit Simon Petrus et traxit rete in terram, plenum magnis piscibus centum quinquaginta tribus', sound: 'ah-SHEN-deet SEE-mon PEH-troos et TRAHK-seet REH-teh een TER-rahm, PLEH-noom MAH-nyees PEE-shee-boos CHEN-toom kween-kwah-JEEN-tah TREE-boos', gloss: 'Simon Peter went up and drew the net to land, full of great fish, a hundred and fifty-three', note: 'sc before e is sh.' },
          { form: 'Et cum tanti essent, non est scissum rete', sound: 'et koom TAHN-tee EHS-sent, non est SHEES-soom REH-teh', gloss: 'And though there were so many, the net was not broken', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'The net was not broken.',
        lines: [
          { form: 'non est scissum rete', sound: 'non est SHEES-soom REH-teh', gloss: 'the net was not broken' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does centum quinquaginta tribus mean?', answer: 'A hundred and fifty-three. tribus is ablative with piscibus.' },
      { prompt: 'What does non est scissum rete mean?', answer: 'The net was not broken.' },
      { prompt: 'How do you say tribus and scissum?', answer: 'TREE-boos. SHEES-soom. sc before i is sh.' },
    ],
  }
}

function theThirdTime(): CourseLesson {
  return {
    slug: 'the-third-time',
    title: 'The third time',
    aim: 'Hear Hoc jam tertio manifestatus est as This is now the third time he was manifested.',
    practices: ['Venite, prandete, Come and dine', 'Hoc jam tertio manifestatus est, This is now the third time he was manifested'],
    passage: { reference: 'John 21:12–14', href: john21 },
    status: 'ready',
    notes: [
      {
        title: 'The third time',
        body: 'tertio is the third time. This is now the third time Jesus was manifested to his disciples after he was risen from the dead. Come and dine. None of those at table dared ask him, Who are you? knowing that it was the Lord. Jesus comes and takes bread and gives it to them, and fish likewise.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Jesus says to them, Come and dine. None of those reclining dared ask him, Who are you? knowing that it was the Lord.',
        lines: [
          { form: 'Dicit eis Jesus: Venite, prandete', sound: 'DEE-cheet EH-ees YEH-soos: veh-NEE-teh, PRAHN-deh-teh', gloss: 'Jesus says to them: Come and dine' },
          { form: 'Et nemo audebat discumbentium interrogare eum: Tu quis es? scientes, quia Dominus est', sound: 'et NEH-moh ow-DEH-baht dees-koom-BEN-tsee-oom een-ter-roh-GAH-reh EH-oom: too kwees ehs? shee-EN-tehs, KWEE-ah DOH-mee-noos est', gloss: 'And none of those reclining dared ask him: Who are you? knowing that it was the Lord', note: 'sc before i is sh.', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'The words',
        body: 'Jesus comes and takes the bread and gives it to them, and the fish likewise.',
        lines: [
          { form: 'Et venit Jesus, et accipit panem, et dat eis, et piscem similiter', sound: 'et VEH-neet YEH-soos, et AHT-chee-peet PAH-nem, et daht EH-ees, et PEE-shem see-MEE-lee-ter', gloss: 'And Jesus comes and takes the bread and gives it to them, and the fish likewise', note: 'cc before i is t-ch.' },
        ],
      },
      {
        title: 'The third time',
        body: 'This is now the third time Jesus was manifested to his disciples, when he was risen from the dead.',
        lines: [
          { form: 'Hoc jam tertio manifestatus est Jesus discipulis suis cum resurrexisset a mortuis', sound: 'hok yahm TER-tsee-oh mah-nee-fehs-TAH-toos est YEH-soos dee-SHEE-poo-lees SOO-ees koom reh-soor-rek-SEES-set ah MOR-too-ees', gloss: 'This is now the third time Jesus was manifested to his disciples, when he was risen from the dead', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Come and dine.',
        lines: [
          { form: 'Venite, prandete', sound: 'veh-NEE-teh, PRAHN-deh-teh', gloss: 'Come and dine' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Hoc jam tertio manifestatus est mean?', answer: 'This is now the third time he was manifested.' },
      { prompt: 'What does scientes, quia Dominus est mean?', answer: 'Knowing that it is the Lord.' },
      { prompt: 'How do you say scientes and accipit?', answer: 'shee-EN-tehs. sc before i is sh. AHT-chee-peet. cc before i is t-ch.' },
    ],
  }
}

function doYouLoveMe(): CourseLesson {
  return {
    slug: 'do-you-love-me',
    title: 'Do you love me',
    aim: 'Hear Simon Joannis, diligis me plus his? as Simon, son of John, do you love me more than these?',
    practices: ['diligis me plus his?, do you love me more than these?', 'tu scis quia amo te, you know that I love you'],
    passage: { reference: 'John 21:15–17', href: john21 },
    status: 'ready',
    notes: [
      {
        title: 'Do you love me',
        body: 'diligis is the word of the first two questions, and amas is the word of the third. Peter answers each time, You know that I love you. The first two times Jesus says, Feed my lambs. The third time he says, Feed my sheep. Peter was grieved because he said to him the third time, Do you love me?',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'When they had dined, Jesus says to Simon Peter, Simon, son of John, do you love me more than these?',
        lines: [
          { form: 'Cum ergo prandissent, dicit Simoni Petro Jesus: Simon Joannis, diligis me plus his?', sound: 'koom ER-goh prahn-DEES-sent, DEE-cheet SEE-moh-nee PEH-troh YEH-soos: SEE-mon yoh-AHN-nees, DEE-lee-jees meh ploos ees?', gloss: 'When therefore they had dined, Jesus says to Simon Peter: Simon, son of John, do you love me more than these?' },
          { form: 'Dicit ei: Etiam Domine, tu scis quia amo te', sound: 'DEE-cheet EH-ee: EH-tsee-ahm DOH-mee-neh, too shees KWEE-ah AH-moh teh', gloss: 'He says to him: Yes, Lord, you know that I love you', note: 'sc before i is sh.', href: '/lexicon/L0019' },
          { form: 'Dicit ei: Pasce agnos meos', sound: 'DEE-cheet EH-ee: PAH-sheh AH-nyohs MEH-ohs', gloss: 'He says to him: Feed my lambs', note: 'gn is ny.' },
        ],
      },
      {
        title: 'The words',
        body: 'He says to him again, Simon, son of John, do you love me? He says, Yes, Lord, you know that I love you. He says, Feed my lambs.',
        lines: [
          { form: 'Dicit ei iterum: Simon Joannis, diligis me?', sound: 'DEE-cheet EH-ee EE-teh-room: SEE-mon yoh-AHN-nees, DEE-lee-jees meh?', gloss: 'He says to him again: Simon, son of John, do you love me?' },
          { form: 'Ait illi: Etiam Domine, tu scis quia amo te', sound: 'AH-eet EEL-lee: EH-tsee-ahm DOH-mee-neh, too shees KWEE-ah AH-moh teh', gloss: 'He says to him: Yes, Lord, you know that I love you', note: 'sc before i is sh.', href: '/lexicon/L0019' },
          { form: 'Dicit ei: Pasce agnos meos', sound: 'DEE-cheet EH-ee: PAH-sheh AH-nyohs MEH-ohs', gloss: 'He says to him: Feed my lambs' },
        ],
      },
      {
        title: 'The third time',
        body: 'He says to him the third time, Simon, son of John, do you love me? Peter was grieved. Lord, you know all things, you know that I love you. Feed my sheep.',
        lines: [
          { form: 'Dicit ei tertio: Simon Joannis, amas me?', sound: 'DEE-cheet EH-ee TER-tsee-oh: SEE-mon yoh-AHN-nees, AH-mahs meh?', gloss: 'He says to him the third time: Simon, son of John, do you love me?' },
          { form: 'Contristatus est Petrus, quia dixit ei tertio: Amas me?', sound: 'kon-trees-TAH-toos est PEH-troos, KWEE-ah DEEK-seet EH-ee TER-tsee-oh: AH-mahs meh?', gloss: 'Peter was grieved because he said to him the third time: Do you love me?' },
          { form: 'Domine, tu omnia nosti, tu scis quia amo te. Dixit ei: Pasce oves meas', sound: 'DOH-mee-neh, too OM-nee-ah NOHS-tee, too shees KWEE-ah AH-moh teh. DEEK-seet EH-ee: PAH-sheh OH-vehs MEH-ahs', gloss: 'Lord, you know all things, you know that I love you. He said to him: Feed my sheep', note: 'sc before i is sh.', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Feed my sheep.',
        lines: [
          { form: 'Pasce oves meas', sound: 'PAH-sheh OH-vehs MEH-ahs', gloss: 'Feed my sheep' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Simon Joannis, diligis me plus his? mean?', answer: 'Simon, son of John, do you love me more than these?' },
      { prompt: 'What does tu scis quia amo te mean?', answer: 'You know that I love you.' },
      { prompt: 'How do you say diligis, amas, and agnos?', answer: 'DEE-lee-jees. g before i is j. AH-mahs. AH-nyohs. gn is ny.' },
    ],
  }
}

function youFollowMe(): CourseLesson {
  return {
    slug: 'you-follow-me',
    title: 'Follow me',
    aim: 'Hear Sequere me as Follow me.',
    practices: ['cum esses junior, when you were younger', 'Sequere me, Follow me'],
    passage: { reference: 'John 21:18–19', href: john21 },
    status: 'ready',
    notes: [
      {
        title: 'Follow me',
        body: 'cum esses is when you were younger. cum senueris is when you grow old. You will stretch out your hands, and another will gird you and lead you where you do not wish. He said this signifying by what death he should glorify God. And when he had said this, he says to him, Follow me.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Amen, amen, I say to you: when you were younger, you girded yourself and walked where you would.',
        lines: [
          { form: 'Amen, amen dico tibi: cum esses junior, cingebas te, et ambulabas ubi volebas', sound: 'AH-men, AH-men DEE-koh TEE-bee: koom EHS-sehs YOO-nee-or, cheen-JEH-bahs teh, et ahm-boo-LAH-bahs OO-bee voh-LEH-bahs', gloss: 'Amen, amen, I say to you: when you were younger, you girded yourself and walked where you would' },
        ],
      },
      {
        title: 'The words',
        body: 'When you grow old, you will stretch out your hands, and another will gird you and lead you where you do not wish.',
        lines: [
          { form: 'cum autem senueris, extendes manus tuas, et alius te cinget, et ducet quo tu non vis', sound: 'koom OW-tem seh-NOO-eh-rees, eks-TEN-dehs MAH-noos TOO-ahs, et AH-lee-oos teh CHEEN-jet, et DOO-chet kwoh too non vees', gloss: 'but when you grow old, you will stretch out your hands, and another will gird you and lead you where you do not wish' },
        ],
      },
      {
        title: 'Follow me',
        body: 'He said this signifying by what death he should glorify God. Follow me.',
        lines: [
          { form: 'Hoc autem dixit significans qua morte clarificaturus esset Deum', sound: 'hok OW-tem DEEK-seet see-NYEE-fee-kahns kwah MOR-teh klah-ree-fee-KAH-too-roos EHS-set DEH-oom', gloss: 'He said this signifying by what death he should glorify God', href: '/lexicon/L0020' },
          { form: 'Et cum hoc dixisset, dicit ei: Sequere me', sound: 'et koom hok deek-SEES-set, DEE-cheet EH-ee: SEH-kweh-reh meh', gloss: 'And when he had said this, he says to him: Follow me' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Follow me.',
        lines: [
          { form: 'Sequere me', sound: 'SEH-kweh-reh meh', gloss: 'Follow me' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Sequere me mean?', answer: 'Follow me.' },
      { prompt: 'What does cum esses junior mean?', answer: 'When you were younger. esses is imperfect subjunctive.' },
      { prompt: 'How do you say senueris and Sequere?', answer: 'seh-NOO-eh-rees. SEH-kweh-reh.' },
    ],
  }
}

function whatIsThatToYou(): CourseLesson {
  return {
    slug: 'what-is-that-to-you',
    title: 'What is that to you',
    aim: 'Hear quid ad te? as what is that to you?',
    practices: ['Sic eum volo manere donec veniam, I will that he remain until I come', 'quid ad te?, what is that to you?'],
    passage: { reference: 'John 21:20–23', href: john21 },
    status: 'ready',
    notes: [
      {
        title: 'What is that to you',
        body: 'quid ad te asks what this is to Peter. Jesus says, I will that he remain until I come. What is that to you? Follow me. This word went out among the brethren, that that disciple does not die. Jesus did not say to him, He does not die, but, I will that he remain until I come. What is that to you? Peter had turned and seen the disciple whom Jesus loved following, who had leaned on his breast at supper.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Peter, turning, saw that disciple whom Jesus loved following, who also leaned on his breast at supper, and said, Lord, who is it that will betray you?',
        lines: [
          { form: 'Conversus Petrus vidit illum discipulum, quem diligebat Jesus, sequentem', sound: 'kon-VER-soos PEH-troos VEE-deet EEL-loom dee-SHEE-poo-loom, kwem dee-lee-JEH-baht YEH-soos, seh-KWEN-tem', gloss: 'Peter, turning, saw that disciple whom Jesus loved following', note: 'sc before i is sh.' },
          { form: 'qui et recubuit in cœna super pectus ejus, et dixit: Domine, quis est qui tradet te?', sound: 'kwee et reh-koo-BOO-eet een CHEH-nah SOO-per PEK-toos EH-yoos, et DEEK-seet: DOH-mee-neh, kwees est kwee TRAH-det teh?', gloss: 'who also leaned on his breast at supper, and said: Lord, who is it that will betray you?', note: 'œ is eh.', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'The words',
        body: 'When Peter had seen him, he says to Jesus, Lord, what of this man?',
        lines: [
          { form: 'Hunc ergo cum vidisset Petrus, dixit Jesu: Domine, hic autem quid?', sound: 'hoonk ER-goh koom vee-DEES-set PEH-troos, DEEK-seet YEH-soo: DOH-mee-neh, heek OW-tem kweed?', gloss: 'When Peter therefore had seen him, he said to Jesus: Lord, what of this man?', href: '/lexicon/L0019' },
        ],
      },
      {
        title: 'What is that to you',
        body: 'I will that he remain until I come. What is that to you? You follow me. Jesus did not say, He does not die.',
        lines: [
          { form: 'Sic eum volo manere donec veniam, quid ad te? tu me sequere', sound: 'seek EH-oom VOH-loh MAH-neh-reh DOH-nek VEH-nee-ahm, kweed ahd teh? too meh SEH-kweh-reh', gloss: 'I will that he remain until I come. What is that to you? You follow me' },
          { form: 'Exiit ergo sermo iste inter fratres quia discipulus ille non moritur', sound: 'EK-see-eet ER-goh SER-moh EES-teh EEN-ter FRAH-trehs KWEE-ah dee-SHEE-poo-loos EEL-leh non MOH-ree-toor', gloss: 'This word therefore went out among the brethren, that that disciple does not die', note: 'sc before i is sh.', href: '/lexicon/L0039' },
          { form: 'Et non dixit ei Jesus: Non moritur, sed: Sic eum volo manere donec veniam, quid ad te?', sound: 'et non DEEK-seet EH-ee YEH-soos: non MOH-ree-toor, sed: seek EH-oom VOH-loh MAH-neh-reh DOH-nek VEH-nee-ahm, kweed ahd teh?', gloss: 'And Jesus did not say to him: He does not die, but: I will that he remain until I come. What is that to you?' },
        ],
      },
      {
        title: 'Say it again',
        body: 'What is that to you?',
        lines: [
          { form: 'quid ad te?', sound: 'kweed ahd teh?', gloss: 'what is that to you?' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does quid ad te? mean?', answer: 'What is that to you?' },
      { prompt: 'What does Sic eum volo manere donec veniam mean?', answer: 'I will that he remain until I come.' },
      { prompt: 'How do you say veniam and cœna?', answer: 'VEH-nee-ahm. CHEH-nah. œ is eh.' },
    ],
  }
}

function theBooks(): CourseLesson {
  return {
    slug: 'the-books',
    title: 'The books',
    aim: 'Hear nec ipsum arbitror mundum capere posse as I do not think the world itself could contain.',
    practices: ['Hic est discipulus ille, This is that disciple', 'nec ipsum arbitror mundum capere posse eos, qui scribendi sunt, libros, I do not think the world itself could contain the books that would be written'],
    passage: { reference: 'John 21:24–25', href: john21 },
    status: 'ready',
    notes: [
      {
        title: 'The world itself',
        body: 'This is that disciple who bears witness of these things and has written them, and we know that his witness is true. There are also many other things which Jesus did. If they were written one by one, I do not think the world itself could contain the books that would be written.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'This is that disciple who bears witness of these things and has written them, and we know that his witness is true.',
        lines: [
          { form: 'Hic est discipulus ille qui testimonium perhibet de his, et scripsit hæc', sound: 'heek est dee-SHEE-poo-loos EEL-leh kwee tehs-tee-MOH-nee-oom PER-hee-bet deh ees, et SKREEP-seet hek', gloss: 'This is that disciple who bears witness of these things and has written them', note: 'sc before i is sh.' },
          { form: 'et scimus quia verum est testimonium ejus', sound: 'et SHEE-moos KWEE-ah VEH-room est tehs-tee-MOH-nee-oom EH-yoos', gloss: 'and we know that his witness is true', note: 'sc before i is sh.' },
        ],
      },
      {
        title: 'The words',
        body: 'There are also many other things which Jesus did, which if they were written one by one, I do not think the world itself could contain the books that would be written.',
        lines: [
          { form: 'Sunt autem et alia multa quæ fecit Jesus', sound: 'soont OW-tem et AH-lee-ah MOOL-tah kweh FEH-cheet YEH-soos', gloss: 'There are also many other things which Jesus did', note: 'æ is eh.' },
          { form: 'quæ si scribantur per singula, nec ipsum arbitror mundum capere posse eos, qui scribendi sunt, libros', sound: 'kweh see skree-BAHN-toor per SEEN-goo-lah, nek EEP-soom AHR-bee-tror MOON-doom KAH-peh-reh POHS-seh EH-ohs, kwee skree-BEN-dee soont, LEE-brohs', gloss: 'which if they were written one by one, I do not think the world itself could contain the books that would be written', note: 'æ is eh.' },
        ],
      },
      {
        title: 'The world itself',
        body: 'scribendi sunt is to be written. capere posse is to be able to contain. The world itself is not thought able to hold them.',
        lines: [
          { form: 'nec ipsum arbitror mundum capere posse', sound: 'nek EEP-soom AHR-bee-tror MOON-doom KAH-peh-reh POHS-seh', gloss: 'I do not think the world itself could contain' },
        ],
      },
      {
        title: 'Say it again',
        body: 'This is that disciple.',
        lines: [
          { form: 'Hic est discipulus ille', sound: 'heek est dee-SHEE-poo-loos EEL-leh', gloss: 'This is that disciple' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does nec ipsum arbitror mundum capere posse mean?', answer: 'I do not think the world itself could contain them.' },
      { prompt: 'What does Hic est discipulus ille mean?', answer: 'This is that disciple.' },
      { prompt: 'How do you say scribantur and arbitror?', answer: 'skree-BAHN-toor. AHR-bee-tror.' },
    ],
  }
}
export const johnAfterNineLessons: CourseLesson[] = [
  throughTheDoor(),
  theyKnowHisVoice(),
  iAmTheDoor(),
  theGoodShepherd(),
  iKnowMine(),
  powerToLayItDown(),
  canADemon(),
  howLong(),
  mySheepHear(),
  iAndTheFather(),
  thoughYouAreAMan(),
  youAreGods(),
  believeTheWorks(),
  acrossTheJordan(),
  notUntoDeath(),
  letUsGo(),
  twelveHours(),
  heSleeps(),
  forYourSake(),
  fifteenStadia(),
  ifYouHadBeenHere(),
  iAmTheResurrection(),
  theTeacherIsHere(),
  jesusWept(),
  couldNotThisMan(),
  ifYouBelieve(),
  lazarusComeForth(),
  whatShallWeDo(),
  oneManShouldDie(),
  fromThatDay(),
  theFeetOfJesus(),
  threeHundredDenarii(),
  letHerKeepIt(),
  becauseOfHim(),
  doNotFear(),
  afterHim(),
  weWishToSee(),
  unlessAGrain(),
  glorifyYourName(),
  liftedFromTheEarth(),
  whileYouHaveTheLight(),
  heBlindedTheirEyes(),
  theGloryOfMen(),
  iHaveComeAsLight(),
  theWordWillJudge(),
  toTheEnd(),
  youWashMyFeet(),
  unlessIWashYou(),
  asIHaveDone(),
  aServantIsNotGreater(),
  theHeelAgainstMe(),
  theMorsel(),
  itWasNight(),
  aNewCommandment(),
  theCockWillNotCrow(),
  iWillComeAgain(),
  iAmTheWay(),
  whoSeesMe(),
  greaterWorks(),
  anotherParaclete(),
  iWillNotLeaveYou(),
  weWillCome(),
  myPeace(),
  theFatherIsGreater(),
  theTrueVine(),
  unlessItAbide(),
  whateverYouWish(),
  abideInMyLove(),
  greaterLove(),
  iChoseYou(),
  ifTheWorldHates(),
  ifIHadNotCome(),
  heWillBearWitness(),
  theyWillPutYouOut(),
  itIsBetter(),
  heWillConvict(),
  ofMine(),
  aLittleWhile(),
  sorrowIntoJoy(),
  askAndReceive(),
  iCameForth(),
  iHaveOvercome(),
  thisIsEternalLife(),
  glorifyMe(),
  iManifestedYourName(),
  holyFather(),
  theSonOfPerdition(),
  notOfTheWorld(),
  sanctifyThem(),
  thatTheyMayBeOne(),
  righteousFather(),
  acrossTheBrook(),
  iAmHe(),
  letTheseGo(),
  theCup(),
  oneManDie(),
  iAmNot(),
  iSpokeOpenly(),
  ifISpokeEvil(),
  theCockCrowed(),
  lestTheyBeDefiled(),
  myKingdom(),
  whatIsTruth(),
  hailTheKing(),
  beholdTheMan(),
  crucifyHim(),
  noPower(),
  noKingButCaesar(),
  bearingTheCross(),
  whatIHaveWritten(),
  letUsCastLots(),
  beholdYourSon(),
  itIsFinished(),
  bloodAndWater(),
  notABone(),
  theyLaidJesus(),
  theyHaveTakenTheLord(),
  theLinenCloths(),
  heSawAndBelieved(),
  whyDoYouWeep(),
  mary(),
  doNotTouchMe(),
  peaceToYou(),
  unlessISee(),
  myLordAndMyGod(),
  theseAreWritten(),
  iGoFishing(),
  castTheNet(),
  itIsTheLord(),
  aHundredFiftyThree(),
  theThirdTime(),
  doYouLoveMe(),
  youFollowMe(),
  whatIsThatToYou(),
  theBooks(),
]

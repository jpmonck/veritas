import type { CourseLesson } from './types'
import { johnEndLessons } from './greek-john-end'

const john1 = '/word/read?book=John&chapter=1&translation=ESV'
const john2 = '/word/read?book=John&chapter=2&translation=ESV'
const john3 = '/word/read?book=John&chapter=3&translation=ESV'
const john4 = '/word/read?book=John&chapter=4&translation=ESV'
const john5 = '/word/read?book=John&chapter=5&translation=ESV'
const john6 = '/word/read?book=John&chapter=6&translation=ESV'
const john7 = '/word/read?book=John&chapter=7&translation=ESV'
const john8 = '/word/read?book=John&chapter=8&translation=ESV'
const john9 = '/word/read?book=John&chapter=9&translation=ESV'
const john10 = '/word/read?book=John&chapter=10&translation=ESV'
const john11 = '/word/read?book=John&chapter=11&translation=ESV'
const john12 = '/word/read?book=John&chapter=12&translation=ESV'
const john13 = '/word/read?book=John&chapter=13&translation=ESV'
const john14 = '/word/read?book=John&chapter=14&translation=ESV'
const john15 = '/word/read?book=John&chapter=15&translation=ESV'
const john16 = '/word/read?book=John&chapter=16&translation=ESV'
const john17 = '/word/read?book=John&chapter=17&translation=ESV'
const john18 = '/word/read?book=John&chapter=18&translation=ESV'
const john19 = '/word/read?book=John&chapter=19&translation=ESV'
const john20 = '/word/read?book=John&chapter=20&translation=ESV'
const john21 = '/word/read?book=John&chapter=21&translation=ESV'

function cameToBe(): CourseLesson {
  return {
    slug: 'came-to-be',
    title: 'All things came to be',
    aim: 'Hear ἐγένετο as a coming-to-be, and ἦν as a state that simply was.',
    practices: ['ἦν for a state, ἐγένετο for a coming-to-be', 'A neuter plural subject with a singular verb'],
    passage: { reference: 'John 1:2–3', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'Was, and came to be',
        body: 'ἦν is the past of εἰμί, I am. It names a state. ἐγένετο is the past of γίνομαι, I come to be. It names a start. The lexicon headword for both ἐγένετο and γέγονεν is γίνομαι.',
      },
    ],
    steps: [
      {
        title: 'He was in the beginning',
        body: 'Verse 2 uses ἦν. The Word was already with God. Nothing in the line says he came to be there.',
        lines: [
          { form: 'οὗτος', sound: 'HOO-tos', gloss: 'this one, he', href: '/lexicon/G3778' },
          { form: 'ἦν', sound: 'ayn', gloss: 'was', note: 'A state. The past of εἰμί.', href: '/lexicon/G1510' },
          { form: 'ἐν ἀρχῇ', sound: 'en ar-KHAY', gloss: 'in the beginning', href: '/lexicon/G746' },
          { form: 'πρὸς τὸν θεόν', sound: 'pros ton the-ON', gloss: 'with God', href: '/lexicon/G2316' },
        ],
      },
      {
        title: 'All things were made',
        body: 'ἐγένετο names a coming-to-be. The reader’s English is were made. πάντα is neuter plural, all things, and the verb stays singular. A neuter plural subject takes a singular verb.',
        lines: [
          { form: 'πάντα', sound: 'PAN-ta', gloss: 'all things', href: '/lexicon/G3956' },
          { form: 'δι᾽ αὐτοῦ', sound: 'dee ow-TOO', gloss: 'through him', href: '/lexicon/G1223' },
          { form: 'ἐγένετο', sound: 'e-GHE-ne-to', gloss: 'were made, came to be', href: '/lexicon/G1096' },
          { form: 'χωρὶς αὐτοῦ', sound: 'kho-RIS ow-TOO', gloss: 'without him', href: '/lexicon/G5565' },
          { form: 'οὐδὲ ἓν', sound: 'oo-DE HEN', gloss: 'not even one thing', note: 'ἕν has a rough breathing, so it starts with h.', href: '/lexicon/G1520' },
        ],
      },
      {
        title: 'That was made',
        body: 'γέγονεν is the same verb, in a finished form. The English of the line is that was made. You do not need the finished-form pattern yet. The headword is still γίνομαι.',
        lines: [
          { form: 'ὃ γέγονεν', sound: 'ho GHE-go-nen', gloss: 'that was made', note: 'ὃ has a rough breathing.', href: '/lexicon/G1096' },
        ],
      },
    ],
    checks: [
      { prompt: 'In John 1:2, does ἦν name a state or a coming-to-be?', answer: 'A state. ἦν is the past of εἰμί: he was.' },
      { prompt: 'Why is ἐγένετο singular when πάντα is plural?', answer: 'πάντα is neuter plural, and a neuter plural subject takes a singular verb. The English is were made.' },
      { prompt: 'What lexicon headword covers both ἐγένετο and γέγονεν?', answer: 'γίνομαι, G1096. γέγονεν is the finished form of the same verb.' },
    ],
  }
}

function lifeAndLight(): CourseLesson {
  return {
    slug: 'life-and-light',
    title: 'Life and light',
    aim: 'Match the article to the noun: ἡ with ζωή, τό with φῶς.',
    practices: ['Feminine ἡ ζωή and neuter τὸ φῶς', 'The genitive plural τῶν ἀνθρώπων'],
    passage: { reference: 'John 1:4–5', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'The article takes the noun’s gender',
        body: 'You know the masculine row, ὁ λόγος. ζωή is feminine, so the article is ἡ. φῶς is neuter, so the article is τό. τῶν is the genitive plural, of the, with ἀνθρώπων.',
      },
    ],
    steps: [
      {
        title: 'In him was life',
        body: 'The first ζωή has no article: life. Then ἡ ζωή is the life, and τὸ φῶς is the light. τῶν ἀνθρώπων is of men, genitive plural.',
        lines: [
          { form: 'ἐν αὐτῷ', sound: 'en ow-TO', gloss: 'in him', note: 'Dative. The iota under the omega is silent.' },
          { form: 'ζωὴ', sound: 'dzo-AY', gloss: 'life', href: '/lexicon/G2222' },
          { form: 'ἡ ζωὴ', sound: 'hay dzo-AY', gloss: 'the life', note: 'Feminine article. The grave is the accent before the next word.' },
          { form: 'τὸ φῶς', sound: 'to FOS', gloss: 'the light', note: 'Neuter article. φῶς is one syllable.', href: '/lexicon/G5457' },
          { form: 'τῶν ἀνθρώπων', sound: 'ton an-THRO-pon', gloss: 'of men', href: '/lexicon/G444' },
        ],
      },
      {
        title: 'The light shines',
        body: 'φαίνει is present. The light shines, and keeps shining. τῇ σκοτίᾳ is dative feminine after ἐν, in the darkness.',
        lines: [
          { form: 'τὸ φῶς', sound: 'to FOS', gloss: 'the light' },
          { form: 'ἐν τῇ σκοτίᾳ', sound: 'en tay sko-TEE-a', gloss: 'in the darkness', note: 'τῇ is the feminine dative. The iota under the alpha is silent.', href: '/lexicon/G4653' },
          { form: 'φαίνει', sound: 'FAHEE-nee', gloss: 'shines', note: 'αι is the aisle sound, then ει is ay.', href: '/lexicon/G5316' },
        ],
      },
      {
        title: 'Has not overcome it',
        body: 'ἡ σκοτία is feminine, the darkness. αὐτὸ is it, the light. οὐ κατέλαβεν is the reader’s line has not overcome. The past shape of that verb can wait.',
        lines: [
          { form: 'ἡ σκοτία', sound: 'hay sko-TEE-a', gloss: 'the darkness' },
          { form: 'αὐτὸ', sound: 'ow-TO', gloss: 'it', note: 'Neuter, the light.' },
          { form: 'οὐ κατέλαβεν', sound: 'oo ka-TE-la-ben', gloss: 'has not overcome', href: '/lexicon/G2638' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is the article ἡ with ζωή?', answer: 'ζωή is feminine. The article matches the noun.' },
      { prompt: 'Why is the article τό with φῶς?', answer: 'φῶς is neuter, so the article is τό.' },
      { prompt: 'What does τῶν mark in τῶν ἀνθρώπων?', answer: 'Genitive plural: of men. It matches ἀνθρώπων in case and number.' },
    ],
  }
}

function aWitness(): CourseLesson {
  return {
    slug: 'a-witness',
    title: 'A man sent from God',
    aim: 'Read ἵνα with a subjunctive as in order that.',
    practices: ['ἵνα μαρτυρήσῃ, that he might bear witness', 'ἵνα πάντες πιστεύσωσιν, that all might believe'],
    passage: { reference: 'John 1:6–8', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'ἵνα and the purpose',
        body: 'ἵνα with a subjunctive is in order that. Burton’s name for this use is purpose. ἵνα μαρτυρήσῃ, that he might bear witness. ἵνα πάντες πιστεύσωσιν, that all might believe.',
      },
    ],
    steps: [
      {
        title: 'A man whose name was John',
        body: 'ἐγένετο ἄνθρωπος is there was a man. ἀπεσταλμένος describes him: sent. ὄνομα αὐτῷ is a name to him, which the English reads as his name.',
        lines: [
          { form: 'ἐγένετο', sound: 'e-GHE-ne-to', gloss: 'there was' },
          { form: 'ἄνθρωπος', sound: 'AN-thro-pos', gloss: 'a man', href: '/lexicon/G444' },
          { form: 'ἀπεσταλμένος παρὰ θεοῦ', sound: 'a-pe-stal-ME-nos pa-RA the-OO', gloss: 'sent from God', note: 'ἀπεσταλμένος describes the man.', href: '/lexicon/G649' },
          { form: 'ὄνομα αὐτῷ', sound: 'O-no-ma ow-TO', gloss: 'his name', note: 'A name to him.', href: '/lexicon/G3686' },
          { form: 'Ἰωάννης', sound: 'ee-o-AN-nace', gloss: 'John', note: 'Rough breathing on the iota.', href: '/lexicon/G2491' },
        ],
      },
      {
        title: 'That all might believe',
        body: 'Two ἵνα clauses give the purpose. He came as a witness so that he might bear witness about the light, and so that all might believe through him.',
        lines: [
          { form: 'ἦλθεν εἰς μαρτυρίαν', sound: 'AYL-then ice mar-too-REE-an', gloss: 'came as a witness', href: '/lexicon/G3141' },
          { form: 'ἵνα μαρτυρήσῃ', sound: 'HEE-na mar-too-RAY-say', gloss: 'that he might bear witness', note: 'The iota under the eta is silent.', href: '/lexicon/G2443' },
          { form: 'περὶ τοῦ φωτός', sound: 'pe-REE too fo-TOS', gloss: 'about the light' },
          { form: 'ἵνα πάντες πιστεύσωσιν', sound: 'HEE-na PAN-tes pee-STYOO-so-sin', gloss: 'that all might believe', href: '/lexicon/G4100' },
          { form: 'δι᾽ αὐτοῦ', sound: 'dee ow-TOO', gloss: 'through him' },
        ],
      },
      {
        title: 'He was not the light',
        body: 'οὐκ ἦν denies the state: he was not the light. ἀλλ᾽ ἵνα μαρτυρήσῃ turns the line to the purpose. The reader’s English is but came to bear witness about the light.',
        lines: [
          { form: 'οὐκ ἦν', sound: 'ook ayn', gloss: 'he was not' },
          { form: 'ἐκεῖνος', sound: 'e-KEE-nos', gloss: 'that one', href: '/lexicon/G1565' },
          { form: 'τὸ φῶς', sound: 'to FOS', gloss: 'the light' },
          { form: 'ἀλλ᾽ ἵνα μαρτυρήσῃ', sound: 'all HEE-na mar-too-RAY-say', gloss: 'but that he might bear witness' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἵνα with a subjunctive mean in these verses?', answer: 'In order that. It gives the purpose.' },
      { prompt: 'What is the purpose of ἵνα πάντες πιστεύσωσιν?', answer: 'That all might believe through him.' },
      { prompt: 'What does ἀπεσταλμένος do in verse 6?', answer: 'It describes the man: sent from God.' },
    ],
  }
}

function hisOwn(): CourseLesson {
  return {
    slug: 'his-own',
    title: 'He came to his own',
    aim: 'Read οὐ, and οὐκ before a vowel, as the not of a fact.',
    practices: ['οὐκ ἔγνω, did not know', 'οὐ παρέλαβον, did not receive'],
    passage: { reference: 'John 1:9–11', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'οὐ denies a fact',
        body: 'οὐ with an indicative verb denies a fact. Before a vowel it is written οὐκ. Before a rough breathing it is written οὐχ. οὐκ ἔγνω, did not know. οὐ παρέλαβον, did not receive.',
      },
    ],
    steps: [
      {
        title: 'The true light',
        body: 'ἦν is the main verb: the true light was. ἐρχόμενον describes the light, coming into the world. The reader’s English is was coming into the world.',
        lines: [
          { form: 'τὸ φῶς τὸ ἀληθινὸν', sound: 'to FOS to a-lay-thee-NON', gloss: 'the true light', href: '/lexicon/G228' },
          { form: 'ὃ φωτίζει', sound: 'ho fo-TEE-dzee', gloss: 'which gives light', href: '/lexicon/G5461' },
          { form: 'πάντα ἄνθρωπον', sound: 'PAN-ta AN-thro-pon', gloss: 'everyone' },
          { form: 'ἐρχόμενον εἰς τὸν κόσμον', sound: 'er-KHO-me-non ice ton KOS-mon', gloss: 'coming into the world', note: 'A describing word with the light. ἦν is the main verb.', href: '/lexicon/G2889' },
        ],
      },
      {
        title: 'The world did not know him',
        body: 'ὁ κόσμος is nominative, the subject. αὐτὸν is accusative, him, even though it stands before the verb. οὐκ ἔγνω denies the fact: did not know.',
        lines: [
          { form: 'ὁ κόσμος', sound: 'ho KOS-mos', gloss: 'the world' },
          { form: 'δι᾽ αὐτοῦ ἐγένετο', sound: 'dee ow-TOO e-GHE-ne-to', gloss: 'was made through him' },
          { form: 'αὐτὸν οὐκ ἔγνω', sound: 'ow-TON ook EG-no', gloss: 'did not know him', note: 'αὐτόν is accusative, the object. ἔγνω ends in omega.', href: '/lexicon/G1097' },
        ],
      },
      {
        title: 'His own people did not receive him',
        body: 'τὰ ἴδια is neuter, his own place. οἱ ἴδιοι is masculine, his own people. That is why the English changes. οὐ παρέλαβον denies the fact: did not receive.',
        lines: [
          { form: 'εἰς τὰ ἴδια', sound: 'ice ta EE-dee-a', gloss: 'to his own', href: '/lexicon/G2398' },
          { form: 'ἦλθεν', sound: 'AYL-then', gloss: 'he came' },
          { form: 'οἱ ἴδιοι', sound: 'hoy EE-dee-oy', gloss: 'his own people' },
          { form: 'αὐτὸν οὐ παρέλαβον', sound: 'ow-TON oo pa-RE-la-bon', gloss: 'did not receive him', href: '/lexicon/G3880' },
        ],
      },
    ],
    checks: [
      { prompt: 'When is οὐ written οὐκ?', answer: 'Before a vowel. Before a rough breathing it is οὐχ. All three deny a fact.' },
      { prompt: 'In αὐτὸν οὐκ ἔγνω, why is αὐτόν not the subject?', answer: 'It is accusative, the object. ὁ κόσμος is the subject.' },
      { prompt: 'Why does the English shift from his own to his own people?', answer: 'τὰ ἴδια is neuter. οἱ ἴδιοι is masculine, the people.' },
    ],
  }
}

function childrenOfGod(): CourseLesson {
  return {
    slug: 'children-of-god',
    title: 'The right to become children',
    aim: 'Read γενέσθαι as the infinitive of γίνομαι: to become.',
    practices: ['ἔδωκεν ἐξουσίαν γενέσθαι, he gave the right to become', 'ἐκ with the genitive, of or from'],
    passage: { reference: 'John 1:12–13', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'The infinitive',
        body: 'γενέσθαι is the infinitive of γίνομαι, the to-form: to become. ἔδωκεν ἐξουσίαν γενέσθαι, he gave the right to become. ἐκ with a genitive is of, or from.',
      },
    ],
    steps: [
      {
        title: 'To all who did receive him',
        body: 'ὅσοι is all who, and δέ stands second, as you already know. The reader’s to all who comes from the giving: he gave the right to them. ἔλαβον αὐτόν is did receive him.',
        lines: [
          { form: 'ὅσοι δὲ ἔλαβον αὐτόν', sound: 'HO-soy de E-la-bon ow-TON', gloss: 'but all who did receive him', note: 'δέ is second.', href: '/lexicon/G2983' },
          { form: 'ἔδωκεν αὐτοῖς', sound: 'E-do-ken ow-TOICE', gloss: 'he gave them', href: '/lexicon/G1325' },
          { form: 'ἐξουσίαν', sound: 'ex-oo-SEE-an', gloss: 'the right', href: '/lexicon/G1849' },
          { form: 'τέκνα θεοῦ', sound: 'TEK-na the-OO', gloss: 'children of God', href: '/lexicon/G5043' },
        ],
      },
      {
        title: 'To become',
        body: 'γενέσθαι is to become. It completes the right. τοῖς πιστεύουσιν is to those who believe. The reader’s English of that line is who believed in his name.',
        lines: [
          { form: 'γενέσθαι', sound: 'ghe-NES-thahee', gloss: 'to become', note: 'Infinitive of γίνομαι. αι is the aisle sound.', href: '/lexicon/G1096' },
          { form: 'τοῖς πιστεύουσιν', sound: 'toice pee-STYOO-oo-sin', gloss: 'to those who believed', href: '/lexicon/G4100' },
          { form: 'εἰς τὸ ὄνομα αὐτοῦ', sound: 'ice to O-no-ma ow-TOO', gloss: 'in his name' },
        ],
      },
      {
        title: 'Born of God',
        body: 'ἐκ with the genitive names the source, of or from. Before a vowel it is written ἐξ. The Greek αἱμάτων is plural. The reader’s English is blood. ἐγεννήθησαν is were born.',
        lines: [
          { form: 'οὐκ ἐξ αἱμάτων', sound: 'ook ex hahee-MA-ton', gloss: 'not of blood', href: '/lexicon/G129' },
          { form: 'οὐδὲ ἐκ θελήματος σαρκὸς', sound: 'oo-DE ek the-LAY-ma-tos sar-KOS', gloss: 'nor of the will of the flesh', href: '/lexicon/G4561' },
          { form: 'οὐδὲ ἐκ θελήματος ἀνδρὸς', sound: 'oo-DE ek the-LAY-ma-tos an-DROS', gloss: 'nor of the will of man', href: '/lexicon/G435' },
          { form: 'ἀλλ᾽ ἐκ θεοῦ', sound: 'all ek the-OO', gloss: 'but of God' },
          { form: 'ἐγεννήθησαν', sound: 'e-ghen-NAY-thay-san', gloss: 'were born', href: '/lexicon/G1080' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is γενέσθαι, and what does it mean?', answer: 'The infinitive of γίνομαι. It means to become.' },
      { prompt: 'What does ἐκ with a genitive mean here?', answer: 'Of, or from. It names the source: of God.' },
      { prompt: 'Where does δέ stand?', answer: 'Second. ὅσοι δὲ ἔλαβον αὐτόν.' },
    ],
  }
}

function becameFlesh(): CourseLesson {
  return {
    slug: 'became-flesh',
    title: 'The Word became flesh',
    aim: 'Read the genitive after πλήρης: full of grace and truth.',
    practices: ['σὰρξ ἐγένετο, became flesh', 'πλήρης χάριτος καὶ ἀληθείας, full of grace and truth'],
    passage: { reference: 'John 1:14', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'Full of',
        body: 'πλήρης means full. The genitive after it names what fills: χάριτος καὶ ἀληθείας, of grace and of truth. The reader’s English is full of grace and truth.',
      },
    ],
    steps: [
      {
        title: 'Became flesh and dwelt among us',
        body: 'σὰρξ ἐγένετο uses the verb you know: became flesh. ἐσκήνωσεν is built on the word for a tent. The reader’s English is dwelt among us.',
        lines: [
          { form: 'ὁ λόγος', sound: 'ho LO-gos', gloss: 'the Word' },
          { form: 'σὰρξ ἐγένετο', sound: 'sarx e-GHE-ne-to', gloss: 'became flesh', href: '/lexicon/G4561' },
          { form: 'ἐσκήνωσεν ἐν ἡμῖν', sound: 'es-KAY-no-sen en hay-MIN', gloss: 'dwelt among us', href: '/lexicon/G4637' },
        ],
      },
      {
        title: 'We have seen his glory',
        body: 'ἐθεασάμεθα is we have seen. The reader’s line for ὡς μονογενοῦς παρὰ πατρός is as of the only Son from the Father. The Greek word is μονογενής, one of a kind. The word son is the reader’s English.',
        lines: [
          { form: 'ἐθεασάμεθα', sound: 'e-the-a-SA-me-tha', gloss: 'we have seen', href: '/lexicon/G2300' },
          { form: 'τὴν δόξαν αὐτοῦ', sound: 'tayn DOX-an ow-TOO', gloss: 'his glory', href: '/lexicon/G1391' },
          { form: 'ὡς μονογενοῦς παρὰ πατρός', sound: 'hos mo-no-ghe-NOOCE pa-RA pa-TROS', gloss: 'as of the only Son from the Father', note: 'ὡς starts with a rough breathing. μονογενής means one of a kind.', href: '/lexicon/G3439' },
        ],
      },
      {
        title: 'Full of grace and truth',
        body: 'The two genitives name what he is full of. χάριτος is the genitive of χάρις. ἀληθείας is the genitive of ἀλήθεια.',
        lines: [
          { form: 'πλήρης', sound: 'PLAY-race', gloss: 'full', href: '/lexicon/G4134' },
          { form: 'χάριτος', sound: 'KHA-ree-tos', gloss: 'of grace', href: '/lexicon/G5485' },
          { form: 'καὶ ἀληθείας', sound: 'kahee a-lay-THEE-as', gloss: 'and of truth', href: '/lexicon/G225' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case follows πλήρης, and what does it name?', answer: 'The genitive. It names what fills: of grace and truth.' },
      { prompt: 'What does the Greek word μονογενής mean in this verse?', answer: 'One of a kind. The reader’s English says the only Son.' },
      { prompt: 'What is the English of ἐσκήνωσεν ἐν ἡμῖν?', answer: 'Dwelt among us. The verb is built on the word for a tent.' },
    ],
  }
}

function graceUponGrace(): CourseLesson {
  return {
    slug: 'grace-upon-grace',
    title: 'Grace upon grace',
    aim: 'Read ὅτι as because, or for: it gives the reason.',
    practices: ['ὅτι πρῶτός μου ἦν, because he was before me', 'χάριν ἀντὶ χάριτος, grace upon grace'],
    passage: { reference: 'John 1:15–16', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'ὅτι gives the reason',
        body: 'ὅτι here is causal. Burton’s name for it is a causal conjunction: it gives the reason. In these two verses the reader’s English is because, and for.',
      },
    ],
    steps: [
      {
        title: 'John bore witness',
        body: 'μαρτυρεῖ is a present, bears witness. In this story the reader’s English is bore witness. κέκραγεν λέγων is cried out, saying.',
        lines: [
          { form: 'Ἰωάννης μαρτυρεῖ', sound: 'ee-o-AN-nace mar-too-REE', gloss: 'John bore witness', note: 'The Greek is present. The story’s English is bore witness.', href: '/lexicon/G3140' },
          { form: 'περὶ αὐτοῦ', sound: 'pe-REE ow-TOO', gloss: 'about him' },
          { form: 'καὶ κέκραγεν λέγων', sound: 'kahee KE-kra-ghen LE-gon', gloss: 'and cried out, saying' },
        ],
      },
      {
        title: 'Because he was before me',
        body: 'ἐρχόμενος describes the one who comes. The last line gives the reason. μου leans on the word before it, so the accent you see sits on the last syllable of πρῶτος.',
        lines: [
          { form: 'ὁ ὀπίσω μου ἐρχόμενος', sound: 'ho o-PEE-so moo er-KHO-me-nos', gloss: 'he who comes after me', href: '/lexicon/G3694' },
          { form: 'ἔμπροσθέν μου γέγονεν', sound: 'EM-pros-then moo GHE-go-nen', gloss: 'ranks before me', href: '/lexicon/G1715' },
          { form: 'ὅτι πρῶτός μου ἦν', sound: 'HO-tee pro-TOS moo ayn', gloss: 'because he was before me', href: '/lexicon/G3754' },
        ],
      },
      {
        title: 'Grace upon grace',
        body: 'The first word is again ὅτι, and the reader’s English is For. ἀντί with the genitive is in place of. The reader’s English of the whole phrase is grace upon grace.',
        lines: [
          { form: 'ὅτι', sound: 'HO-tee', gloss: 'for' },
          { form: 'ἐκ τοῦ πληρώματος αὐτοῦ', sound: 'ek too play-RO-ma-tos ow-TOO', gloss: 'from his fullness', href: '/lexicon/G4138' },
          { form: 'ἡμεῖς πάντες ἐλάβομεν', sound: 'hay-MICE PAN-tes e-LA-bo-men', gloss: 'we have all received' },
          { form: 'χάριν ἀντὶ χάριτος', sound: 'KHA-rin an-TEE KHA-ree-tos', gloss: 'grace upon grace', href: '/lexicon/G473' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ὅτι do in these two verses?', answer: 'It gives the reason. The English is because, or for.' },
      { prompt: 'Why is the accent on the last syllable of πρῶτός μου?', answer: 'μου leans on πρῶτος, so the accent you see sits on the last syllable.' },
      { prompt: 'What is the reader’s English of χάριν ἀντὶ χάριτος?', answer: 'Grace upon grace. ἀντί with the genitive is in place of.' },
    ],
  }
}

function noOneHasSeen(): CourseLesson {
  return {
    slug: 'no-one-has-seen',
    title: 'No one has ever seen God',
    aim: 'Read ἑώρακεν as has seen: a finished seeing that still stands.',
    practices: ['ἑώρακεν, has seen', 'μονογενὴς θεός, and the reader’s English God the only Son'],
    passage: { reference: 'John 1:17–18', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'One finished seeing',
        body: 'ἑώρακεν, from ὁράω, means has seen. Learn this one form. The rough breathing is the h at the start. The whole perfect pattern can wait.',
      },
    ],
    steps: [
      {
        title: 'Given through Moses',
        body: 'ἐδόθη is was given. ἡ χάρις καὶ ἡ ἀλήθεια are grace and truth, and ἐγένετο is came, the verb you already know.',
        lines: [
          { form: 'ὁ νόμος', sound: 'ho NO-mos', gloss: 'the law', href: '/lexicon/G3551' },
          { form: 'διὰ Μωϋσέως ἐδόθη', sound: 'dee-A mo-oo-SE-oce e-DO-thay', gloss: 'was given through Moses', note: 'The two dots on upsilon keep it from joining the omega.', href: '/lexicon/G3475' },
          { form: 'ἡ χάρις καὶ ἡ ἀλήθεια', sound: 'hay KHA-ris kahee hay a-LAY-thee-a', gloss: 'grace and truth' },
          { form: 'διὰ Ἰησοῦ Χριστοῦ ἐγένετο', sound: 'dee-A ee-ay-SOO khris-TOO e-GHE-ne-to', gloss: 'came through Jesus Christ', href: '/lexicon/G5547' },
        ],
      },
      {
        title: 'No one has ever seen God',
        body: 'θεόν is accusative, the object, even though it stands first. οὐδείς is the subject, no one. ἑώρακεν is has seen.',
        lines: [
          { form: 'θεόν', sound: 'the-ON', gloss: 'God', note: 'Accusative. The object.' },
          { form: 'οὐδεὶς', sound: 'oo-DICE', gloss: 'no one', href: '/lexicon/G3762' },
          { form: 'ἑώρακεν', sound: 'he-O-ra-ken', gloss: 'has seen', note: 'Rough breathing. A finished seeing that still stands.', href: '/lexicon/G3708' },
          { form: 'πώποτε', sound: 'PO-po-te', gloss: 'ever', href: '/lexicon/G4455' },
        ],
      },
      {
        title: 'He has made him known',
        body: 'The noun in μονογενὴς θεός is θεός, God. μονογενής means one of a kind. The reader’s English of the phrase is God the only Son. ἐξηγήσατο is he has made him known.',
        lines: [
          { form: 'μονογενὴς θεὸς', sound: 'mo-no-ghe-NACE the-OS', gloss: 'God the only Son', note: 'The noun is θεός, God.', href: '/lexicon/G2316' },
          { form: 'ὁ ὢν εἰς τὸν κόλπον τοῦ πατρός', sound: 'ho on ice ton KOL-pon too pa-TROS', gloss: 'who is at the Father’s side', note: 'ὢν has a rough breathing. κόλπον is the breast; the reader’s English is at the Father’s side.', href: '/lexicon/G3962' },
          { form: 'ἐκεῖνος ἐξηγήσατο', sound: 'e-KEE-nos ex-ay-GHAY-sa-to', gloss: 'he has made him known', href: '/lexicon/G1834' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἑώρακεν mean, and what verb is it from?', answer: 'Has seen. It is from ὁράω, G3708. The seeing is finished and still stands.' },
      { prompt: 'Why is θεόν not the subject in θεὸν οὐδεὶς ἑώρακεν?', answer: 'θεόν is accusative, the object. οὐδείς, no one, is the subject.' },
      { prompt: 'What is the Greek noun in μονογενὴς θεός?', answer: 'θεός, God. The reader’s English of the phrase is God the only Son.' },
    ],
  }
}

function whoAreYou(): CourseLesson {
  return {
    slug: 'who-are-you',
    title: 'Who are you?',
    aim: 'Read τίς εἶ as Who are you?, and an article on the predicate as a named role.',
    practices: ['σὺ τίς εἶ, Who are you?', 'οὐκ εἰμὶ ὁ χριστός, I am not the Christ'],
    passage: { reference: 'John 1:19–23', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'The article names the role',
        body: 'τίς means who, and εἶ means you are, from εἰμί. When the predicate has the article, it names a role: ὁ χριστός, the Christ. In John 1:1, θεός had no article and said what the Word was.',
      },
    ],
    steps: [
      {
        title: 'Who are you?',
        body: 'σὺ τίς εἶ is the question the priests bring. αὕτη is feminine, matching ἡ μαρτυρία, this is the testimony.',
        lines: [
          { form: 'σὺ τίς εἶ', sound: 'soo TIS ee', gloss: 'Who are you?', note: 'εἶ is you are. εἰμί is I am.', href: '/lexicon/G5101' },
          { form: 'αὕτη ἐστὶν ἡ μαρτυρία', sound: 'HOW-tay es-TIN hay mar-too-REE-a', gloss: 'this is the testimony', href: '/lexicon/G3141' },
        ],
      },
      {
        title: 'I am not the Christ',
        body: 'The article on ὁ χριστός names the role. He is not that one. The same article names ὁ προφήτης, the Prophet, in their next question.',
        lines: [
          { form: 'ἐγὼ οὐκ εἰμὶ ὁ χριστός', sound: 'e-GO ook ee-MEE ho khris-TOS', gloss: 'I am not the Christ', href: '/lexicon/G5547' },
          { form: 'οὐκ εἰμί', sound: 'ook ee-MEE', gloss: 'I am not', href: '/lexicon/G1510' },
          { form: 'ὁ προφήτης εἶ σύ', sound: 'ho pro-FAY-tace ee soo', gloss: 'Are you the Prophet?', href: '/lexicon/G4396' },
        ],
      },
      {
        title: 'The voice in the wilderness',
        body: 'The Greek of his answer has no separate word for am. The reader’s English supplies I am. Take the Isaiah line as one phrase: Make straight the way of the Lord.',
        lines: [
          { form: 'ἐγὼ φωνὴ βοῶντος', sound: 'e-GO fo-NAY bo-ON-tos', gloss: 'I am the voice of one crying out', note: 'The Greek has no εἰμί here. The English supplies am.', href: '/lexicon/G5456' },
          { form: 'ἐν τῇ ἐρήμῳ', sound: 'en tay e-RAY-mo', gloss: 'in the wilderness', href: '/lexicon/G2048' },
          { form: 'εὐθύνατε τὴν ὁδὸν κυρίου', sound: 'yoo-THOO-na-te tayn ho-DON koo-REE-oo', gloss: 'Make straight the way of the Lord', href: '/lexicon/G2962' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does τίς εἶ mean?', answer: 'Who are you? εἶ is you are, from εἰμί.' },
      { prompt: 'What does the article do in οὐκ εἰμὶ ὁ χριστός?', answer: 'It names the role: the Christ. He says he is not that one.' },
      { prompt: 'Where is the verb am in ἐγὼ φωνὴ βοῶντος?', answer: 'It is not written. The reader’s English supplies I am.' },
    ],
  }
}

function iBaptize(): CourseLesson {
  return {
    slug: 'i-baptize',
    title: 'I baptize with water',
    aim: 'Read βαπτίζω as the present, I baptize, the work John is doing.',
    practices: ['βαπτίζω, I baptize, and βαπτίζεις, you baptize', 'ἐν ὕδατι, with water'],
    passage: { reference: 'John 1:24–28', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'A present act',
        body: 'βαπτίζω is present, I baptize. βαπτίζεις is you baptize. ἐν ὕδατι is the dative you already know. Here the reader’s English is with water.',
      },
    ],
    steps: [
      {
        title: 'Why are you baptizing?',
        body: 'τί here is why. εἰ is if. The article on ὁ χριστός is the same naming article as in the last lesson.',
        lines: [
          { form: 'τί οὖν βαπτίζεις', sound: 'tee oon bap-TIDZ-ice', gloss: 'Then why are you baptizing?', href: '/lexicon/G907' },
          { form: 'εἰ σὺ οὐκ εἶ ὁ χριστὸς', sound: 'ee soo ook ee ho khris-TOS', gloss: 'if you are not the Christ', note: 'εἰ is if. εἶ is you are.' },
        ],
      },
      {
        title: 'I baptize with water',
        body: 'John answers with the present. ἕστηκεν means stands. μέσος ὑμῶν is among you. οἴδατε is you know, from οἶδα.',
        lines: [
          { form: 'ἐγὼ βαπτίζω ἐν ὕδατι', sound: 'e-GO bap-TIDZ-o en HOO-da-tee', gloss: 'I baptize with water', note: 'ὕδατι is dative. The upsilon is the French u.', href: '/lexicon/G5204' },
          { form: 'μέσος ὑμῶν ἕστηκεν', sound: 'ME-sos hoo-MON HE-stay-ken', gloss: 'among you stands', note: 'ἕστηκεν means stands.', href: '/lexicon/G2476' },
          { form: 'ὃν ὑμεῖς οὐκ οἴδατε', sound: 'hon hoo-MICE ook OY-da-te', gloss: 'one you do not know', href: '/lexicon/G1492' },
        ],
      },
      {
        title: 'Not worthy to untie',
        body: 'ἵνα λύσω is the purpose you already know: that I might untie. The reader’s English is worthy to untie. These things happen at Bethany, across the Jordan, where John was baptizing.',
        lines: [
          { form: 'ὁ ὀπίσω μου ἐρχόμενος', sound: 'ho o-PEE-so moo er-KHO-me-nos', gloss: 'he who comes after me' },
          { form: 'οὐκ εἰμὶ ἐγὼ ἄξιος ἵνα λύσω', sound: 'ook ee-MEE e-GO AX-ee-os HEE-na LOO-so', gloss: 'I am not worthy to untie', href: '/lexicon/G514' },
          { form: 'τὸν ἱμάντα τοῦ ὑποδήματος', sound: 'ton hee-MAN-ta too hoo-po-DAY-ma-tos', gloss: 'the strap of the sandal', href: '/lexicon/G2438' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does βαπτίζω mean?', answer: 'I baptize. It is present, the work John is doing.' },
      { prompt: 'What case is ὕδατι, and what is the reader’s English?', answer: 'Dative. The English is with water.' },
      { prompt: 'What does ἕστηκεν mean?', answer: 'Stands. Among you stands one you do not know.' },
    ],
  }
}

function theLamb(): CourseLesson {
  return {
    slug: 'the-lamb',
    title: 'The Lamb of God',
    aim: 'Read ὁ αἴρων as the article plus a describing word: who takes away.',
    practices: ['ὁ ἀμνὸς τοῦ θεοῦ, the Lamb of God', 'ὁ αἴρων, who takes away'],
    passage: { reference: 'John 1:29–31', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'Who takes away',
        body: 'ὁ αἴρων agrees with ὁ ἀμνός. Both are masculine nominative. The describing word means who takes away. βλέπει and λέγει are present forms. In this story the reader’s English is saw and said.',
      },
    ],
    steps: [
      {
        title: 'Behold, the Lamb',
        body: 'ἴδε is Behold. The genitive τοῦ θεοῦ is of God. ὁ αἴρων takes τὴν ἁμαρτίαν, the sin, as its object.',
        lines: [
          { form: 'ἴδε', sound: 'EE-de', gloss: 'Behold', href: '/lexicon/G2396' },
          { form: 'ὁ ἀμνὸς τοῦ θεοῦ', sound: 'ho am-NOS too the-OO', gloss: 'the Lamb of God', href: '/lexicon/G286' },
          { form: 'ὁ αἴρων τὴν ἁμαρτίαν τοῦ κόσμου', sound: 'ho AHEE-ron tayn ha-mar-TEE-an too KOS-moo', gloss: 'who takes away the sin of the world', note: 'αι is the aisle sound. The word agrees with the Lamb.', href: '/lexicon/G142' },
        ],
      },
      {
        title: 'After me comes a man',
        body: 'ὅτι is the because you already know. ἔμπροσθέν μου γέγονεν is the same ranks before me as in the witness’s cry.',
        lines: [
          { form: 'ὀπίσω μου ἔρχεται ἀνὴρ', sound: 'o-PEE-so moo ER-khe-tahee a-NAYR', gloss: 'After me comes a man', href: '/lexicon/G435' },
          { form: 'ὃς ἔμπροσθέν μου γέγονεν', sound: 'hos EM-pros-then moo GHE-go-nen', gloss: 'who ranks before me' },
          { form: 'ὅτι πρῶτός μου ἦν', sound: 'HO-tee pro-TOS moo ayn', gloss: 'because he was before me' },
        ],
      },
      {
        title: 'That he might be revealed',
        body: 'κἀγώ is καὶ ἐγώ, and I. ἵνα is the purpose again. φανερωθῇ is might be revealed. The reader’s English is that he might be revealed to Israel.',
        lines: [
          { form: 'κἀγὼ οὐκ ᾔδειν αὐτόν', sound: 'ka-GO ook AY-din ow-TON', gloss: 'I myself did not know him', note: 'κἀγώ is καὶ ἐγώ, and I.' },
          { form: 'ἵνα φανερωθῇ τῷ Ἰσραήλ', sound: 'HEE-na fa-ne-ro-THAY to is-ra-AYL', gloss: 'that he might be revealed to Israel', href: '/lexicon/G5319' },
          { form: 'ἦλθον ἐγὼ ἐν ὕδατι βαπτίζων', sound: 'AYL-thon e-GO en HOO-da-tee bap-TIDZ-on', gloss: 'I came baptizing with water' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ὁ αἴρων mean, and what does it agree with?', answer: 'Who takes away. It agrees with ὁ ἀμνός, the Lamb.' },
      { prompt: 'What are βλέπει and λέγει in this story?', answer: 'Present forms. The reader’s English is saw and said.' },
      { prompt: 'What is κἀγώ?', answer: 'καὶ ἐγώ, and I. And I did not know him.' },
    ],
  }
}

function theSpirit(): CourseLesson {
  return {
    slug: 'the-spirit',
    title: 'The Spirit remained on him',
    aim: 'Read ἐπί with the accusative as on: it remained on him.',
    practices: ['ἔμεινεν ἐπ᾽ αὐτόν, it remained on him', 'ἐν πνεύματι ἁγίῳ, with the Holy Spirit'],
    passage: { reference: 'John 1:32–34', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'On him',
        body: 'Here ἐπί with the accusative is on. ἔμεινεν ἐπ᾽ αὐτόν, it remained on him. ἐν πνεύματι ἁγίῳ is a different case, the dative: with the Holy Spirit.',
      },
    ],
    steps: [
      {
        title: 'Like a dove',
        body: 'τεθέαμαι is a finished seeing, the same kind of form as ἑώρακεν. The reader’s English is I saw. καταβαῖνον describes the Spirit, coming down. ὡς is like.',
        lines: [
          { form: 'τεθέαμαι τὸ πνεῦμα', sound: 'te-THE-a-mahee to PNYOO-ma', gloss: 'I saw the Spirit', href: '/lexicon/G4151' },
          { form: 'καταβαῖνον ὡς περιστερὰν', sound: 'ka-ta-BAHEE-non hos pe-ree-ste-RAN', gloss: 'descend like a dove', note: 'ὡς has a rough breathing and an omega.', href: '/lexicon/G4058' },
          { form: 'ἐξ οὐρανοῦ', sound: 'ex oo-ra-NOO', gloss: 'from heaven', href: '/lexicon/G3772' },
        ],
      },
      {
        title: 'Remained on him',
        body: 'The new point is ἐπί plus the accusative. The second line is later in the witness: this is he who baptizes with the Holy Spirit. That with is ἐν and the dative.',
        lines: [
          { form: 'ἔμεινεν ἐπ᾽ αὐτόν', sound: 'E-mee-nen ep ow-TON', gloss: 'it remained on him', href: '/lexicon/G1909' },
          { form: 'ὁ βαπτίζων ἐν πνεύματι ἁγίῳ', sound: 'ho bap-TIDZ-on en PNYOO-ma-tee ha-GHEE-o', gloss: 'who baptizes with the Holy Spirit', note: 'Dative. A different case from ἐπ᾽ αὐτόν.', href: '/lexicon/G40' },
        ],
      },
      {
        title: 'This is the Son of God',
        body: 'ἑώρακα is the has seen of the last lesson, now in the I form. The article on ὁ υἱός names the role, as ὁ χριστός did.',
        lines: [
          { form: 'ἑώρακα', sound: 'he-O-ra-ka', gloss: 'I have seen', href: '/lexicon/G3708' },
          { form: 'μεμαρτύρηκα', sound: 'me-mar-TOO-ray-ka', gloss: 'I have borne witness', href: '/lexicon/G3140' },
          { form: 'οὗτός ἐστιν ὁ υἱὸς τοῦ θεοῦ', sound: 'HOO-tos ES-tin ho hwee-OS too the-OO', gloss: 'this is the Son of God', href: '/lexicon/G5207' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἐπί with the accusative mean in ἔμεινεν ἐπ᾽ αὐτόν?', answer: 'On. It remained on him.' },
      { prompt: 'What case is πνεύματι in ἐν πνεύματι ἁγίῳ?', answer: 'Dative. The English is with the Holy Spirit.' },
      { prompt: 'What kind of form is τεθέαμαι?', answer: 'A finished seeing, like ἑώρακεν. The reader’s English is I saw.' },
    ],
  }
}

function comeAndSee(): CourseLesson {
  return {
    slug: 'come-and-see',
    title: 'Come and you will see',
    aim: 'Read ἔρχεσθε as a command to the two disciples: Come.',
    practices: ['ἔρχεσθε, Come', 'ὄψεσθε, you will see'],
    passage: { reference: 'John 1:35–39', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'A command to both of them',
        body: 'ἔρχεσθε is a command, Come, said to more than one person. ὄψεσθε is you will see. Learn the command. The will-see form can stay a gloss for now.',
      },
    ],
    steps: [
      {
        title: 'Behold, the Lamb of God',
        body: 'John is standing with two of his disciples. He says again, Behold, the Lamb of God. λέγει is present. In this story the reader’s English is said.',
        lines: [
          { form: 'ἴδε ὁ ἀμνὸς τοῦ θεοῦ', sound: 'EE-de ho am-NOS too the-OO', gloss: 'Behold, the Lamb of God' },
          { form: 'ἐκ τῶν μαθητῶν αὐτοῦ δύο', sound: 'ek ton ma-thay-TON ow-TOO DOO-o', gloss: 'two of his disciples', note: 'δύο starts with upsilon, the French u.', href: '/lexicon/G3101' },
        ],
      },
      {
        title: 'They followed Jesus',
        body: 'ἀκολουθέω takes the dative: τῷ Ἰησοῦ is Jesus as the one they followed. They call him Rabbi. The reader’s English of the parenthesis is which means Teacher.',
        lines: [
          { form: 'ἠκολούθησαν τῷ Ἰησοῦ', sound: 'ay-ko-LOO-thay-san to ee-ay-SOO', gloss: 'they followed Jesus', note: 'The person followed is dative.', href: '/lexicon/G190' },
          { form: 'τί ζητεῖτε', sound: 'tee dzay-TEE-te', gloss: 'What are you seeking?', href: '/lexicon/G2212' },
          { form: 'ῥαββί', sound: 'hrab-BEE', gloss: 'Rabbi', note: 'Rho at the start of a word is rh.', href: '/lexicon/G4461' },
          { form: 'ὃ λέγεται μεθερμηνευόμενον διδάσκαλε', sound: 'ho LE-ghe-tahee me-ther-may-nyoo-O-me-non dee-DAS-ka-le', gloss: 'which means Teacher', href: '/lexicon/G1320' },
          { form: 'ποῦ μένεις', sound: 'poo MEN-ice', gloss: 'where are you staying?', href: '/lexicon/G3306' },
        ],
      },
      {
        title: 'Come and you will see',
        body: 'ἔρχεσθε is the command. ὄψεσθε is you will see. They stayed with him that day. The hour was about the tenth.',
        lines: [
          { form: 'ἔρχεσθε', sound: 'ER-khes-the', gloss: 'Come', note: 'A command to the two disciples.', href: '/lexicon/G2064' },
          { form: 'ὄψεσθε', sound: 'OPS-es-the', gloss: 'you will see' },
          { form: 'παρ᾽ αὐτῷ ἔμειναν', sound: 'par ow-TO E-mee-nan', gloss: 'they stayed with him' },
          { form: 'ὥρα ἦν ὡς δεκάτη', sound: 'HO-ra ayn hos de-KA-tay', gloss: 'it was about the tenth hour', note: 'ὥρα has a rough breathing.', href: '/lexicon/G5610' },
        ],
      },
    ],
    checks: [
      { prompt: 'To how many people is ἔρχεσθε spoken?', answer: 'To the two disciples. It is a command: Come.' },
      { prompt: 'What does ὄψεσθε mean?', answer: 'You will see.' },
      { prompt: 'Why is Ἰησοῦ dative in ἠκολούθησαν τῷ Ἰησοῦ?', answer: 'ἀκολουθέω takes the dative for the person followed.' },
    ],
  }
}

function youShallBeCalled(): CourseLesson {
  return {
    slug: 'you-shall-be-called',
    title: 'You shall be called Cephas',
    aim: 'Read κληθήσῃ as you shall be called, said to Simon.',
    practices: ['εὑρήκαμεν τὸν Μεσσίαν, We have found the Messiah', 'σὺ κληθήσῃ Κηφᾶς, You shall be called Cephas'],
    passage: { reference: 'John 1:40–42', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'You shall be called',
        body: 'κληθήσῃ means you shall be called. It is said to Simon alone. Cephas is the name, and the next words say it means Peter.',
      },
    ],
    steps: [
      {
        title: 'We have found the Messiah',
        body: 'εὑρίσκει is present. In this story the reader’s English is found. εὑρήκαμεν is we have found, a finished finding. The parenthesis means Christ.',
        lines: [
          { form: 'Εὑρίσκει οὗτος πρῶτον τὸν ἀδελφὸν τὸν ἴδιον', sound: 'hyoo-RIS-kee HOO-tos PRO-ton ton a-del-FON ton EE-dee-on', gloss: 'he first found his own brother', note: 'Present in the story. The English is found. Rough breathing.', href: '/lexicon/G2147' },
          { form: 'εὑρήκαμεν τὸν Μεσσίαν', sound: 'hyoo-RAY-ka-men ton mes-SEE-an', gloss: 'We have found the Messiah', href: '/lexicon/G3323' },
          { form: 'ὅ ἐστιν μεθερμηνευόμενον χριστός', sound: 'ho ES-tin me-ther-may-nyoo-O-me-non khris-TOS', gloss: 'which means Christ' },
        ],
      },
      {
        title: 'You are Simon',
        body: 'Jesus names him with εἶ, you are, the same word as in Who are you?',
        lines: [
          { form: 'σὺ εἶ Σίμων', sound: 'soo ee SEE-mon', gloss: 'You are Simon' },
          { form: 'ὁ υἱὸς Ἰωάννου', sound: 'ho hwee-OS ee-o-AN-noo', gloss: 'the son of John', href: '/lexicon/G5207' },
        ],
      },
      {
        title: 'You shall be called Cephas',
        body: 'κληθήσῃ is the new form. The iota under the eta is silent. The reader’s English is You shall be called Cephas, which means Peter.',
        lines: [
          { form: 'σὺ κληθήσῃ Κηφᾶς', sound: 'soo klay-THAY-say kay-FAS', gloss: 'You shall be called Cephas', href: '/lexicon/G2564' },
          { form: 'ὃ ἑρμηνεύεται Πέτρος', sound: 'ho her-may-NYOO-e-tahee PE-tros', gloss: 'which means Peter', note: 'ἑρμηνεύεται starts with a rough breathing.', href: '/lexicon/G4074' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does κληθήσῃ mean, and to whom is it said?', answer: 'You shall be called. It is said to Simon.' },
      { prompt: 'What does the reader say Cephas means?', answer: 'Peter.' },
      { prompt: 'What is the English of εὑρίσκει in this story?', answer: 'Found. The Greek word is present.' },
    ],
  }
}

function followMe(): CourseLesson {
  return {
    slug: 'follow-me',
    title: 'Follow me',
    aim: 'Read δύναται with εἶναι as can be.',
    practices: ['ἀκολούθει μοι, Follow me', 'δύναταί τι ἀγαθὸν εἶναι, Can anything good be'],
    passage: { reference: 'John 1:43–46', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'Can be',
        body: 'δύναται means can. εἶναι is the infinitive of εἰμί, to be. Together they say can be. The reader’s English of Nathanael’s question is Can anything good come out of Nazareth?',
      },
    ],
    steps: [
      {
        title: 'Follow me',
        body: 'ἀκολούθει μοι is a command to one person, Philip, the same kind of command as ἔρχεσθε. The dative μοι is me, the one to follow. εὑρίσκει is again a present in the story: found.',
        lines: [
          { form: 'ἀκολούθει μοι', sound: 'a-ko-LOO-thee moy', gloss: 'Follow me', note: 'A command to one person. μοι is dative.', href: '/lexicon/G190' },
          { form: 'εὑρίσκει Φίλιππον', sound: 'hyoo-RIS-kee FEE-lip-pon', gloss: 'he found Philip', href: '/lexicon/G5376' },
        ],
      },
      {
        title: 'Jesus of Nazareth',
        body: 'Philip says they have found the one Moses and the prophets wrote about. The names stand in the object form: Jesus, son of Joseph, the one from Nazareth.',
        lines: [
          { form: 'ὃν ἔγραψεν Μωϋσῆς ἐν τῷ νόμῳ', sound: 'hon E-graps-en mo-oo-SACE en to NO-mo', gloss: 'him of whom Moses wrote in the Law', href: '/lexicon/G1125' },
          { form: 'καὶ οἱ προφῆται', sound: 'kahee hoy pro-FAY-tahee', gloss: 'and the prophets' },
          { form: 'Ἰησοῦν υἱὸν τοῦ Ἰωσὴφ', sound: 'ee-ay-SOON hwee-ON too ee-o-SAYF', gloss: 'Jesus, the son of Joseph', href: '/lexicon/G2501' },
          { form: 'τὸν ἀπὸ Ναζαρέτ', sound: 'ton a-PO na-dza-RET', gloss: 'of Nazareth', href: '/lexicon/G3478' },
        ],
      },
      {
        title: 'Can anything good',
        body: 'The Greek verb is εἶναι, be. The reader’s English is come. τι leans on δύναται, so the accent you see sits on the last syllable. ἔρχου καὶ ἴδε is Come and see, a command to one person.',
        lines: [
          { form: 'ἐκ Ναζαρὲτ', sound: 'ek na-dza-RET', gloss: 'out of Nazareth' },
          { form: 'δύναταί τι ἀγαθὸν εἶναι', sound: 'doo-na-TAHEE tee a-ga-THON EE-nahee', gloss: 'Can anything good be', note: 'δύναται, can, with the infinitive εἶναι, to be.', href: '/lexicon/G1410' },
          { form: 'ἔρχου καὶ ἴδε', sound: 'ER-khoo kahee EE-de', gloss: 'Come and see', href: '/lexicon/G1492' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does δύναταί τι ἀγαθὸν εἶναι mean in Greek, and what does the reader say?', answer: 'Can anything good be. The reader’s English is Can anything good come out of Nazareth?' },
      { prompt: 'What is εἶναι?', answer: 'The infinitive of εἰμί, to be.' },
      { prompt: 'To how many people is ἀκολούθει μοι spoken?', answer: 'To one person, Philip. It is a command: Follow me.' },
    ],
  }
}

function greaterThings(): CourseLesson {
  return {
    slug: 'greater-things',
    title: 'You will see greater things',
    aim: 'Read μείζω τούτων as greater things than these, a comparison in the genitive.',
    practices: ['ἐν ᾧ δόλος οὐκ ἔστιν, in whom there is no deceit', 'μείζω τούτων, greater things than these'],
    passage: { reference: 'John 1:47–51', href: john1 },
    status: 'ready',
    notes: [
      {
        title: 'Than these',
        body: 'μείζω means greater things. τούτων is genitive, than these. The comparison uses the genitive. The reader’s English is greater things than these.',
      },
    ],
    steps: [
      {
        title: 'An Israelite indeed',
        body: 'ἴδε is Behold again. ἐν ᾧ is in whom. δόλος is deceit, and οὐκ ἔστιν is there is not.',
        lines: [
          { form: 'ἴδε ἀληθῶς Ἰσραηλίτης', sound: 'EE-de a-lay-THOCE is-ra-ay-LEE-tace', gloss: 'Behold, an Israelite indeed', note: 'Ἰσραηλίτης starts with a rough breathing.', href: '/lexicon/G2475' },
          { form: 'ἐν ᾧ δόλος οὐκ ἔστιν', sound: 'en ho DO-los ook ES-tin', gloss: 'in whom there is no deceit', note: 'ᾧ has a rough breathing. δόλος starts with delta.', href: '/lexicon/G1388' },
        ],
      },
      {
        title: 'Under the fig tree',
        body: 'The reader’s line begins, Before Philip called you. Hold the words you can read: under the fig tree, I saw you. ὑπό with the accusative is under.',
        lines: [
          { form: 'πόθεν με γινώσκεις', sound: 'PO-then me ghee-NO-skice', gloss: 'How do you know me?', href: '/lexicon/G4159' },
          { form: 'ὑπὸ τὴν συκῆν', sound: 'hoo-PO tayn soo-KAYN', gloss: 'under the fig tree', note: 'Upsilon is the French u, not the wee of υἱός.', href: '/lexicon/G4808' },
          { form: 'εἶδόν σε', sound: 'EE-don se', gloss: 'I saw you', note: 'ει is ay, as in eight.', href: '/lexicon/G1492' },
        ],
      },
      {
        title: 'Greater things than these',
        body: 'ὄψῃ is you will see, said to Nathanael. ἀμὴν ἀμὴν λέγω ὑμῖν is Truly, truly, I say to you. The verse goes on, in the reader, to heaven opened and the angels of God ascending and descending on the Son of Man.',
        lines: [
          { form: 'μείζω τούτων ὄψῃ', sound: 'MEE-dzo TOO-ton OPS-ay', gloss: 'You will see greater things than these', note: 'τούτων is genitive: than these.', href: '/lexicon/G3187' },
          { form: 'ἀμὴν ἀμὴν λέγω ὑμῖν', sound: 'a-MAYN a-MAYN LE-go hoo-MIN', gloss: 'Truly, truly, I say to you', href: '/lexicon/G281' },
          { form: 'τὸν υἱὸν τοῦ ἀνθρώπου', sound: 'ton hwee-ON too an-THRO-poo', gloss: 'the Son of Man' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does μείζω τούτων mean?', answer: 'Greater things than these. τούτων is genitive.' },
      { prompt: 'What case is συκῆν in ὑπὸ τὴν συκῆν?', answer: 'Accusative. ὑπό with the accusative is under.' },
      { prompt: 'How do you say the start of εἶδόν σε?', answer: 'ay, the ει sound, as in eight. I saw you.' },
    ],
  }
}

function theWedding(): CourseLesson {
  return {
    slug: 'the-wedding',
    title: 'They have no wine',
    aim: 'Read τί ἐμοὶ καὶ σοί as a dative question: what to me and to you.',
    practices: ['τί ἐμοὶ καὶ σοί, what does this have to do with me', 'οἶνον οὐκ ἔχουσιν, They have no wine'],
    passage: { reference: 'John 2:1–5', href: john2 },
    status: 'ready',
    notes: [
      {
        title: 'What to me and to you',
        body: 'τί ἐμοὶ καὶ σοί has no verb. ἐμοί and σοί are dative: to me and to you. The reader’s English is Woman, what does this have to do with me?',
      },
    ],
    steps: [
      {
        title: 'A wedding at Cana',
        body: 'On the third day there was a wedding. ἐγένετο is the coming-to-be you know. Jesus also was invited, and his mother was there.',
        lines: [
          { form: 'τῇ ἡμέρᾳ τῇ τρίτῃ', sound: 'tay hay-ME-ra tay TREE-tay', gloss: 'On the third day', href: '/lexicon/G5154' },
          { form: 'γάμος ἐγένετο', sound: 'GA-mos e-GHE-ne-to', gloss: 'there was a wedding', href: '/lexicon/G1062' },
          { form: 'ἐν Κανὰ τῆς Γαλιλαίας', sound: 'en ka-NA tays ga-lee-LAHEE-as', gloss: 'at Cana in Galilee', href: '/lexicon/G2580' },
          { form: 'ἡ μήτηρ τοῦ Ἰησοῦ', sound: 'hay MAY-tayr too ee-ay-SOO', gloss: 'the mother of Jesus', href: '/lexicon/G3384' },
          { form: 'ἐκλήθη δὲ καὶ ὁ Ἰησοῦς', sound: 'e-KLAY-thay de kahee ho ee-ay-SOOS', gloss: 'Jesus also was invited', note: 'δέ is second. The same verb family as κληθήσῃ, you shall be called.', href: '/lexicon/G2564' },
        ],
      },
      {
        title: 'They have no wine',
        body: 'His mother says the wine is gone. οὐκ denies the fact, as you learned in John 1.',
        lines: [
          { form: 'λέγει ἡ μήτηρ τοῦ Ἰησοῦ', sound: 'LE-ghee hay MAY-tayr too ee-ay-SOO', gloss: 'the mother of Jesus said', note: 'λέγει is present. The story’s English is said.' },
          { form: 'οἶνον οὐκ ἔχουσιν', sound: 'OY-non ook E-khoo-sin', gloss: 'They have no wine', href: '/lexicon/G3631' },
        ],
      },
      {
        title: 'What does this have to do with me?',
        body: 'γύναι is Woman, a direct address. Gamma is g, as in go. Then the dative question. Then the hour, and the mother’s word to the servants: Do whatever he tells you.',
        lines: [
          { form: 'γύναι', sound: 'GOO-nahee', gloss: 'Woman', note: 'Upsilon is the French u. αι is the aisle sound.', href: '/lexicon/G1135' },
          { form: 'τί ἐμοὶ καὶ σοί', sound: 'tee e-MOY kahee soy', gloss: 'what does this have to do with me', note: 'Word for word: what to me and to you. Both pronouns are dative.', href: '/lexicon/G5101' },
          { form: 'οὔπω ἥκει ἡ ὥρα μου', sound: 'OO-po HAY-kee hay HO-ra moo', gloss: 'My hour has not yet come', href: '/lexicon/G5610' },
          { form: 'ὅ τι ἂν λέγῃ ὑμῖν ποιήσατε', sound: 'HO tee an LE-ghay hoo-MIN poy-AY-sa-te', gloss: 'Do whatever he tells you', href: '/lexicon/G4160' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does τί ἐμοὶ καὶ σοί mean word for word?', answer: 'What to me and to you. ἐμοί and σοί are dative. The reader’s English is what does this have to do with me?' },
      { prompt: 'What does οὐκ do in οἶνον οὐκ ἔχουσιν?', answer: 'It denies the fact: they have no wine.' },
      { prompt: 'What case are ἐμοί and σοί?', answer: 'Dative. To me and to you.' },
    ],
  }
}

function fillTheJars(): CourseLesson {
  return {
    slug: 'fill-the-jars',
    title: 'Fill the jars',
    aim: 'Read γεμίσατε as a command: Fill.',
    practices: ['γεμίσατε τὰς ὑδρίας ὕδατος, Fill the jars with water', 'ἀρχὴν τῶν σημείων, the first of his signs'],
    passage: { reference: 'John 2:6–11', href: john2 },
    status: 'ready',
    notes: [
      {
        title: 'Fill',
        body: 'γεμίσατε is a command, Fill, said to the servants. One act. φέρετε is the same kind of command, take. Six stone water jars are standing there for the Jewish rites of purification.',
      },
    ],
    steps: [
      {
        title: 'Fill the jars with water',
        body: 'ὕδατος is genitive, of water. The reader’s English is with water. ἐγέμισαν is they filled. ἕως ἄνω is up to the brim.',
        lines: [
          { form: 'γεμίσατε τὰς ὑδρίας ὕδατος', sound: 'ghe-MEE-sa-te tas hoo-DREE-as HOO-da-tos', gloss: 'Fill the jars with water', note: 'ὕδατος is of water. The English is with water.', href: '/lexicon/G1072' },
          { form: 'ἐγέμισαν αὐτὰς ἕως ἄνω', sound: 'e-GHE-mee-san ow-TAS HE-os A-no', gloss: 'they filled them up to the brim', note: 'ἕως has a rough breathing.', href: '/lexicon/G1072' },
        ],
      },
      {
        title: 'Take it to the master of the feast',
        body: 'ἀντλήσατε is another command, Now draw some out. φέρετε is a command too, take. The master of the feast says the good wine was kept until now.',
        lines: [
          { form: 'ἀντλήσατε νῦν', sound: 'ant-LAY-sa-te noon', gloss: 'Now draw some out', note: 'νῦν is upsilon, the French u.', href: '/lexicon/G501' },
          { form: 'φέρετε τῷ ἀρχιτρικλίνῳ', sound: 'FE-re-te to ar-khee-tree-KLEE-no', gloss: 'take it to the master of the feast', href: '/lexicon/G755' },
          { form: 'τετήρηκας τὸν καλὸν οἶνον ἕως ἄρτι', sound: 'te-TAY-ray-kas ton ka-LON OY-non HE-os AR-tee', gloss: 'you have kept the good wine until now', href: '/lexicon/G5083' },
        ],
      },
      {
        title: 'The first of his signs',
        body: 'ἀρχή is the word you learned as beginning. Here it is the first of his signs. He manifested his glory, and his disciples believed in him.',
        lines: [
          { form: 'ταύτην ἐποίησεν ἀρχὴν τῶν σημείων', sound: 'TOW-tayn e-POY-ay-sen ar-KHAYN ton say-MEE-on', gloss: 'This, the first of his signs, he did', href: '/lexicon/G4592' },
          { form: 'ἐφανέρωσεν τὴν δόξαν αὐτοῦ', sound: 'e-fa-NE-ro-sen tayn DOX-an ow-TOO', gloss: 'manifested his glory', href: '/lexicon/G5319' },
          { form: 'ἐπίστευσαν εἰς αὐτὸν', sound: 'e-PEE-styoo-san ice ow-TON', gloss: 'believed in him', note: 'The accent is on the iota.', href: '/lexicon/G4100' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of form is γεμίσατε?', answer: 'A command: Fill. It is said to the servants.' },
      { prompt: 'What case is ὕδατος, and what is the reader’s English?', answer: 'Genitive, of water. The English is with water.' },
      { prompt: 'What does ἀρχή mean in ἀρχὴν τῶν σημείων?', answer: 'The first. It is the same word as beginning in John 1:1.' },
    ],
  }
}

function myFathersHouse(): CourseLesson {
  return {
    slug: 'my-fathers-house',
    title: 'My Father’s house',
    aim: 'Read μή with a command as do not.',
    practices: ['μὴ ποιεῖτε, do not make', 'ἄρατε ταῦτα, Take these things away'],
    passage: { reference: 'John 2:12–17', href: john2 },
    status: 'ready',
    notes: [
      {
        title: 'Do not',
        body: 'οὐ denied a fact. μή with a command says do not. μὴ ποιεῖτε, do not make. ἄρατε is a command too, Take away, from the same verb as ὁ αἴρων.',
      },
    ],
    steps: [
      {
        title: 'He went up to Jerusalem',
        body: 'After the wedding he went down to Capernaum. Then the Passover was at hand, and he went up to Jerusalem. In the temple he found the people who were selling.',
        lines: [
          { form: 'Μετὰ τοῦτο', sound: 'me-TA TOO-to', gloss: 'After this', href: '/lexicon/G3326' },
          { form: 'ἐγγὺς ἦν τὸ πάσχα', sound: 'eng-GOOS ayn to PAS-kha', gloss: 'The Passover was at hand', note: 'Gamma before gamma is ng.', href: '/lexicon/G3957' },
          { form: 'εὗρεν ἐν τῷ ἱερῷ τοὺς πωλοῦντας', sound: 'HYOO-ren en to hee-e-RO tooce po-LOON-tas', gloss: 'he found those who were selling in the temple', note: 'ἱερῷ has a rough breathing.', href: '/lexicon/G2411' },
        ],
      },
      {
        title: 'Do not make',
        body: 'He speaks to the ones selling the pigeons. ἄρατε is Take away. μὴ ποιεῖτε is do not make. τὸν οἶκον is the object, the house. τοῦ πατρός is of my Father, and ἐμπορίου is of trade.',
        lines: [
          { form: 'ἄρατε ταῦτα ἐντεῦθεν', sound: 'A-ra-te TOW-ta en-TYOO-then', gloss: 'Take these things away', note: 'The same verb as ὁ αἴρων, here a command.', href: '/lexicon/G142' },
          { form: 'μὴ ποιεῖτε', sound: 'may poy-EE-te', gloss: 'do not make', note: 'μή with a command. The stress is on ει, sounded ay.', href: '/lexicon/G3361' },
          { form: 'τὸν οἶκον τοῦ πατρός μου', sound: 'ton OY-kon too pa-TROS moo', gloss: 'my Father’s house', href: '/lexicon/G3624' },
          { form: 'οἶκον ἐμπορίου', sound: 'OY-kon em-po-REE-oo', gloss: 'a house of trade', href: '/lexicon/G1712' },
        ],
      },
      {
        title: 'Zeal for your house',
        body: 'The disciples remember a written line. Take it as one phrase. The reader’s English is Zeal for your house will consume me.',
        lines: [
          { form: 'γεγραμμένον ἐστίν', sound: 'ghe-gram-ME-non es-TIN', gloss: 'it was written', href: '/lexicon/G1125' },
          { form: 'ὁ ζῆλος τοῦ οἴκου σου', sound: 'ho DZAY-los too OY-koo soo', gloss: 'Zeal for your house', href: '/lexicon/G2205' },
          { form: 'καταφάγεταί με', sound: 'ka-ta-FA-ghe-tahee me', gloss: 'will consume me', note: 'με leans on the verb.', href: '/lexicon/G2719' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does μή do before a command?', answer: 'It says do not. μὴ ποιεῖτε is do not make. οὐ was the not of a fact.' },
      { prompt: 'What verb is ἄρατε from, and where have you seen it?', answer: 'From αἴρω. ὁ αἴρων was who takes away. Here the command is Take away.' },
      { prompt: 'What is the reader’s English of ὁ ζῆλος τοῦ οἴκου σου καταφάγεταί με?', answer: 'Zeal for your house will consume me.' },
    ],
  }
}

function destroyThisTemple(): CourseLesson {
  return {
    slug: 'destroy-this-temple',
    title: 'Destroy this temple',
    aim: 'Read ἐγερῶ as I will raise, one future form.',
    practices: ['ἐγερῶ αὐτόν, I will raise it up', 'περὶ τοῦ ναοῦ τοῦ σώματος αὐτοῦ, the temple of his body'],
    passage: { reference: 'John 2:18–22', href: john2 },
    status: 'ready',
    notes: [
      {
        title: 'I will raise',
        body: 'ἐγερῶ means I will raise. Jesus says it. ἐγερεῖς is you will raise, the same verb, in the Jews’ question. One pair of forms is enough.',
      },
    ],
    steps: [
      {
        title: 'In three days I will raise it up',
        body: 'They ask for a sign. λύσατε is a command, Destroy. ἐγερῶ is I will raise. The reader’s English of their reply is that the temple was forty-six years in building.',
        lines: [
          { form: 'τί σημεῖον δεικνύεις ἡμῖν', sound: 'tee say-MEE-on dik-NOO-ice hay-MIN', gloss: 'What sign do you show us?', href: '/lexicon/G4592' },
          { form: 'λύσατε τὸν ναὸν τοῦτον', sound: 'LOO-sa-te ton na-ON TOO-ton', gloss: 'Destroy this temple', note: 'A command.', href: '/lexicon/G3485' },
          { form: 'ἐν τρισὶν ἡμέραις ἐγερῶ αὐτόν', sound: 'en tree-SIN hay-ME-raheece e-ghe-RO ow-TON', gloss: 'in three days I will raise it up', href: '/lexicon/G1453' },
        ],
      },
      {
        title: 'The temple of his body',
        body: 'ἐγερεῖς is their question: will you raise it? The narrator says he was speaking about the temple of his body. δέ stands second.',
        lines: [
          { form: 'ἐγερεῖς αὐτόν', sound: 'e-ghe-RICE ow-TON', gloss: 'will you raise it up', note: 'The same verb, said to Jesus.' },
          { form: 'ἐκεῖνος δὲ ἔλεγεν', sound: 'e-KEE-nos de E-le-ghen', gloss: 'But he was speaking' },
          { form: 'περὶ τοῦ ναοῦ τοῦ σώματος αὐτοῦ', sound: 'pe-REE too na-OO too SO-ma-tos ow-TOO', gloss: 'about the temple of his body', href: '/lexicon/G4983' },
        ],
      },
      {
        title: 'They believed the word',
        body: 'When he was raised from the dead, the disciples remembered, and they believed the Scripture and the word that Jesus had spoken.',
        lines: [
          { form: 'ἠγέρθη ἐκ νεκρῶν', sound: 'ay-GHER-thay ek ne-KRON', gloss: 'he was raised from the dead', href: '/lexicon/G3498' },
          { form: 'ἐπίστευσαν τῇ γραφῇ', sound: 'e-PEE-styoo-san tay gra-FAY', gloss: 'they believed the Scripture', note: 'γραφῇ is dative. The iota under the eta is silent.', href: '/lexicon/G1124' },
          { form: 'καὶ τῷ λόγῳ', sound: 'kahee to LO-go', gloss: 'and the word', href: '/lexicon/G3056' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἐγερῶ mean?', answer: 'I will raise. Jesus says it about this temple.' },
      { prompt: 'What does ἐγερεῖς mean, and who says it?', answer: 'You will raise. The Jews say it to Jesus.' },
      { prompt: 'What was he speaking about?', answer: 'The temple of his body. περὶ τοῦ ναοῦ τοῦ σώματος αὐτοῦ.' },
    ],
  }
}

function heDidNotEntrust(): CourseLesson {
  return {
    slug: 'he-did-not-entrust',
    title: 'He did not entrust himself',
    aim: 'Hear ἐπίστευσαν as one past act, and οὐκ ἐπίστευεν as a refusal he kept.',
    practices: ['ἐπίστευσαν for a past act, ἐπίστευεν for a refusal he kept', 'The main clause of verse 25 before the ἵνα clause'],
    passage: { reference: 'John 2:23–25', href: john2 },
    status: 'ready',
    notes: [
      {
        title: 'Imperfect beside aorist',
        body: 'ἐπίστευσαν is aorist: many believed, a past act, done. ἐπίστευεν is imperfect: Jesus did not entrust himself, he kept withholding himself. Same verb, two aspects. In verse 25 the main clause is οὐ χρείαν εἶχεν, he had no need; the ἵνα clause tells what he had no need of, and its verb μαρτυρήσῃ is not the main verb.',
      },
    ],
    steps: [
      {
        title: 'Many believed',
        body: 'The setting is the Passover in Jerusalem. Many saw the signs he was doing and believed in his name. The verb ἐπίστευσαν is aorist, so the whole act is viewed as one event.',
        lines: [
          { form: 'πολλοὶ ἐπίστευσαν εἰς τὸ ὄνομα αὐτοῦ', sound: 'pol-LOY e-PEE-styoo-san ice to O-no-ma ow-TOO', gloss: 'many believed in his name', note: 'aorist: a past act', href: '/lexicon/G4100' },
          { form: 'θεωροῦντες αὐτοῦ τὰ σημεῖα', sound: 'the-o-ROON-tes ow-TOO ta say-MEE-a', gloss: 'seeing his signs', href: '/lexicon/G2334' },
        ],
      },
      {
        title: 'Jesus did not entrust himself',
        body: 'Now the other side. Jesus did not entrust himself to them. The verb ἐπίστευεν is imperfect, so it pictures a continuing stance, not one refusal. The reason follows with διά and the accusative: because he knew all people.',
        lines: [
          { form: 'αὐτὸς δὲ Ἰησοῦς οὐκ ἐπίστευεν αὐτὸν αὐτοῖς', sound: 'ow-TOS de ee-ay-SOOS ook e-PEE-styoo-en ow-TON ow-TOICE', gloss: 'but Jesus himself did not entrust himself to them', note: 'imperfect: kept not entrusting', href: '/lexicon/G4100' },
          { form: 'διὰ τὸ αὐτὸν γινώσκειν πάντας', sound: 'dee-A to ow-TON ghee-NO-skin PAN-tas', gloss: 'because he knew all people', href: '/lexicon/G1097' },
        ],
      },
      {
        title: 'He had no need',
        body: 'Verse 25 gives the main clause first: he had no need. The ἵνα clause names what he had no need of, that someone should bear witness about man. Do not read μαρτυρήσῃ as the main verb; the main verb is εἶχεν. The verse ends with the reason: he himself knew what was in man.',
        lines: [
          { form: 'καὶ ὅτι οὐ χρείαν εἶχεν', sound: 'kahee HO-tee oo KHREE-an EE-khen', gloss: 'and because he had no need', note: 'main clause', href: '/lexicon/G2192' },
          { form: 'ἵνα τις μαρτυρήσῃ περὶ τοῦ ἀνθρώπου', sound: 'HEE-na tis mar-too-RAY-say pe-REE too an-THRO-poo', gloss: 'that someone should bear witness about man', note: 'not the main verb', href: '/lexicon/G3140' },
          { form: 'αὐτὸς γὰρ ἐγίνωσκεν τί ἦν ἐν τῷ ἀνθρώπῳ', sound: 'ow-TOS gar e-GHEE-no-sken tee ayn en to an-THRO-po', gloss: 'for he himself knew what was in man', href: '/lexicon/G1097' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 24, what does the imperfect ἐπίστευεν add beside the aorist ἐπίστευσαν?', answer: 'The aorist presents the many as believing in one past act; the imperfect presents Jesus as continuing not to entrust himself.' },
      { prompt: 'What is the main verb of the clause in verse 25 that contains ἵνα?', answer: 'εἶχεν, he had; the ἵνα clause tells what he had no need of.' },
      { prompt: 'Why is μαρτυρήσῃ not the main verb?', answer: 'It stands inside the ἵνα clause, so it depends on εἶχεν.' },
    ],
  }
}

function bornFromAbove(): CourseLesson {
  return {
    slug: 'born-from-above',
    title: 'Born from above',
    aim: 'Hear ἄνωθεν as from above, and as again. The reader’s English is born again.',
    practices: ['ἄνωθεν as from above, and as again', 'δύναται as the main verb: he cannot see'],
    passage: { reference: 'John 3:1–3', href: john3 },
    status: 'ready',
    notes: [
      {
        title: 'ἄνωθεν: from above, and again',
        body: 'ἄνωθεν means from above. It can also mean again, and the reader\'s English takes it that way: born again. Say both, because the Greek word carries both. In the saying, the main verb is δύναται, he cannot see; γεννηθῇ sits inside ἐὰν μή and is not the main verb.',
      },
    ],
    steps: [
      {
        title: 'A man of the Pharisees',
        body: 'The scene opens with a man named Nicodemus, a ruler of the Jews. He comes to Jesus by night and calls him Rabbi. He says we know that you are a teacher come from God.',
        lines: [
          { form: 'Ἦν δὲ ἄνθρωπος ἐκ τῶν Φαρισαίων Νικόδημος', sound: 'ayn de AN-thro-pos ek ton fa-ree-SAHEE-on nee-KO-day-mos', gloss: 'now there was a man of the Pharisees, Nicodemus', href: '/lexicon/G3530' },
          { form: 'οὗτος ἦλθεν πρὸς αὐτὸν νυκτὸς', sound: 'HOO-tos AYL-then pros ow-TON noo-KTOS', gloss: 'this man came to him by night', href: '/lexicon/G2064' },
        ],
      },
      {
        title: 'No one can do these signs',
        body: 'Nicodemus gives a reason: no one can do these signs unless God is with him. The verb δύναται, can, governs the infinitive ποιεῖν. The ἐὰν μή clause states the condition.',
        lines: [
          { form: 'οὐδεὶς γὰρ δύναται ταῦτα τὰ σημεῖα ποιεῖν', sound: 'oo-DICE gar DOO-na-tahee TOW-ta ta say-MEE-a poy-IN', gloss: 'for no one can do these signs', href: '/lexicon/G4160' },
          { form: 'ἐὰν μὴ ᾖ ὁ θεὸς μετ᾽ αὐτοῦ', sound: 'e-AN may AY ho the-OS met ow-TOO', gloss: 'unless God is with him', href: '/lexicon/G3326' },
        ],
      },
      {
        title: 'Unless one is born ἄνωθεν',
        body: 'Jesus answers with a solemn amen amen. The main verb is δύναται: he cannot see the kingdom of God. The condition is ἐὰν μή with the subjunctive γεννηθῇ, unless one is born. The adverb ἄνωθεν means from above, and also again.',
        lines: [
          { form: 'ἐὰν μή τις γεννηθῇ ἄνωθεν', sound: 'e-AN may tis ghen-nay-THAY A-no-then', gloss: 'unless one is born from above, or again', note: 'ἄνωθεν carries both senses', href: '/lexicon/G509' },
          { form: 'οὐ δύναται ἰδεῖν τὴν βασιλείαν τοῦ θεοῦ', sound: 'oo DOO-na-tahee ee-DIN tayn ba-see-LEE-an too the-OO', gloss: 'he cannot see the kingdom of God', note: 'δύναται is the main verb', href: '/lexicon/G1410' },
        ],
      },
    ],
    checks: [
      { prompt: 'What two senses does ἄνωθεν carry here?', answer: 'From above, and again; the English reads born again.' },
      { prompt: 'Which word is the main verb of Jesus\' saying in verse 3?', answer: 'δύναται, he can; γεννηθῇ is inside ἐὰν μή.' },
      { prompt: 'What does Nicodemus say no one can do without God with him?', answer: 'Do these signs.' },
    ],
  }
}

function bornOfWater(): CourseLesson {
  return {
    slug: 'born-of-water',
    title: 'Unless one is born',
    aim: 'Read John 3:4–8 and recognize ἐὰν μή with a subjunctive as unless, and τὸ πνεῦμα as both wind and Spirit.',
    practices: ['ἐὰν μή with a subjunctive: unless', 'τὸ πνεῦμα as Spirit, and as the wind in verse 8'],
    passage: { reference: 'John 3:4–8', href: john3 },
    status: 'ready',
    notes: [
      {
        title: 'ἐὰν μή with the subjunctive',
        body: 'ἐὰν μή plus a subjunctive verb means unless. Unless one is born of water and the Spirit, he cannot enter the kingdom of God. The subjunctive γεννηθῇ is not the main verb; δύναται carries cannot. In verse 8, τὸ πνεῦμα is the same word as Spirit, but here the sense is the wind: the wind blows where it wishes.',
      },
    ],
    steps: [
      {
        title: 'How can a man be born when old?',
        body: 'Nicodemus takes the saying literally. He asks how a man can be born when he is old. He wonders whether he can enter his mother\'s womb a second time.',
        lines: [
          { form: 'πῶς δύναται ἄνθρωπος γεννηθῆναι γέρων ὤν', sound: 'POS DOO-na-tahee AN-thro-pos ghen-nay-THAY-nahee GHE-ron ON', gloss: 'how can a man be born when he is old', href: '/lexicon/G1080' },
          { form: 'μὴ δύναται εἰς τὴν κοιλίαν τῆς μητρὸς αὐτοῦ δεύτερον εἰσελθεῖν', sound: 'may DOO-na-tahee ice tayn koy-LEE-an tays may-TROS ow-TOO DYOO-te-ron ee-sel-THIN', gloss: 'can he enter his mother\'s womb a second time', href: '/lexicon/G1525' },
        ],
      },
      {
        title: 'Unless one is born of water and Spirit',
        body: 'Jesus repeats amen amen and restates the condition. ἐὰν μή with γεννηθῇ means unless one is born. The birth is ἐξ ὕδατος καὶ πνεύματος, of water and the Spirit. The main verb remains δύναται: he cannot enter the kingdom of God.',
        lines: [
          { form: 'ἐὰν μή τις γεννηθῇ ἐξ ὕδατος καὶ πνεύματος', sound: 'e-AN may tis ghen-nay-THAY ex HOO-da-tos kahee PNYOO-ma-tos', gloss: 'unless one is born of water and the Spirit', note: 'ἐὰν μή + subjunctive', href: '/lexicon/G1437' },
          { form: 'οὐ δύναται εἰσελθεῖν εἰς τὴν βασιλείαν τοῦ θεοῦ', sound: 'oo DOO-na-tahee ee-sel-THIN ice tayn ba-see-LEE-an too the-OO', gloss: 'he cannot enter the kingdom of God', href: '/lexicon/G1525' },
        ],
      },
      {
        title: 'The wind blows where it wishes',
        body: 'What is born of the flesh is flesh; what is born of the Spirit is spirit. Then verse 8 uses the same word πνεῦμα for the wind. The wind blows where it wishes, and you hear its sound. So it is with everyone born of the Spirit.',
        lines: [
          { form: 'τὸ πνεῦμα ὅπου θέλει πνεῖ', sound: 'to PNYOO-ma HO-poo THE-lee PNEE', gloss: 'the wind blows where it wishes', note: 'πνεῦμα here is wind', href: '/lexicon/G4151' },
          { form: 'οὕτως ἐστὶν πᾶς ὁ γεγεννημένος ἐκ τοῦ πνεύματος', sound: 'HOO-toce es-TIN PAS ho ghe-ghen-nay-ME-nos ek too PNYOO-ma-tos', gloss: 'so it is with everyone born of the Spirit', href: '/lexicon/G1080' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἐὰν μή with a subjunctive mean?', answer: 'Unless.' },
      { prompt: 'In verse 5, which verb is the main verb, and which is inside the condition?', answer: 'δύναται is the main verb; γεννηθῇ is inside ἐὰν μή.' },
      { prompt: 'What two senses does τὸ πνεῦμα have in this passage?', answer: 'Spirit, and wind in verse 8.' },
    ],
  }
}

function theSerpentLifted(): CourseLesson {
  return {
    slug: 'the-serpent-lifted',
    title: 'So must the Son of Man',
    aim: 'Read John 3:9–15 and learn δεῖ with an infinitive as it is necessary, he must.',
    practices: ['Find δεῖ in verse 14 and name the infinitive it governs.', 'Read the καθὼς ... οὕτως pair aloud as as ... so.'],
    passage: { reference: 'John 3:9–15', href: john3 },
    status: 'ready',
    notes: [
      {
        title: 'δεῖ plus infinitive',
        body: 'δεῖ means it is necessary, must. It takes an infinitive: ὑψωθῆναι δεῖ, he must be lifted up. The infinitive is not the main verb by itself; δεῖ carries the must. The comparison καθὼς ... οὕτως, as ... so, ties the lifted serpent to the lifted Son of Man.',
      },
    ],
    steps: [
      {
        title: 'How can these things be?',
        body: 'Nicodemus asks how these things can be. Jesus answers as the teacher of Israel: you do not understand these things. He speaks of what we know and bear witness to what we have seen.',
        lines: [
          { form: 'πῶς δύναται ταῦτα γενέσθαι', sound: 'POS DOO-na-tahee TOW-ta ghe-NES-thahee', gloss: 'how can these things be', href: '/lexicon/G1096' },
          { form: 'σὺ εἶ ὁ διδάσκαλος τοῦ Ἰσραὴλ καὶ ταῦτα οὐ γινώσκεις', sound: 'soo ee ho dee-DA-ska-los too is-ra-AYL kahee TOW-ta oo ghee-NO-skice', gloss: 'are you the teacher of Israel and you do not understand these things', href: '/lexicon/G1097' },
        ],
      },
      {
        title: 'No one has ascended',
        body: 'No one has ascended into heaven except the one who descended from heaven, the Son of Man. The exception is marked by εἰ μή, except. The descending one is described with the aorist participle καταβάς.',
        lines: [
          { form: 'οὐδεὶς ἀναβέβηκεν εἰς τὸν οὐρανὸν', sound: 'oo-DICE a-na-BE-bay-ken ice ton oo-ra-NON', gloss: 'no one has ascended into heaven', href: '/lexicon/G305' },
          { form: 'εἰ μὴ ὁ ἐκ τοῦ οὐρανοῦ καταβάς', sound: 'ee may ho ek too oo-ra-NOO ka-ta-BAS', gloss: 'except the one who descended from heaven', href: '/lexicon/G2597' },
        ],
      },
      {
        title: 'So must the Son of Man be lifted up',
        body: 'As Moses lifted up the serpent in the wilderness, so must the Son of Man be lifted up. The must is δεῖ, and the infinitive it governs is ὑψωθῆναι, to be lifted up. The purpose follows in verse 15: that whoever believes may have eternal life.',
        lines: [
          { form: 'καθὼς Μωϋσῆς ὕψωσεν τὸν ὄφιν ἐν τῇ ἐρήμῳ', sound: 'ka-THOCE mo-oo-SACE HOOPS-o-sen ton O-fin en tay e-RAY-mo', gloss: 'as Moses lifted up the serpent in the wilderness', href: '/lexicon/G5312' },
          { form: 'οὕτως ὑψωθῆναι δεῖ τὸν υἱὸν τοῦ ἀνθρώπου', sound: 'HOO-toce hoops-o-THAY-nahee DEE ton hwee-ON too an-THRO-poo', gloss: 'so must the Son of Man be lifted up', note: 'δεῖ + infinitive ὑψωθῆναι', href: '/lexicon/G5312' },
          { form: 'ἵνα πᾶς ὁ πιστεύων ἐν αὐτῷ ἔχῃ ζωὴν αἰώνιον', sound: 'HEE-na PAS ho pee-STYOO-on en ow-TO E-khay dzo-AYN ahee-O-nee-on', gloss: 'that whoever believes in him may have eternal life', href: '/lexicon/G2192' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which word carries the sense must in verse 14?', answer: 'δεῖ; it governs the infinitive ὑψωθῆναι.' },
      { prompt: 'Is ὑψωθῆναι the main verb?', answer: 'No, it is an infinitive depending on δεῖ.' },
      { prompt: 'What pair of words frames the comparison in verse 14?', answer: 'καθώς, as, and οὕτως, so.' },
    ],
  }
}

function godLovedTheWorld(): CourseLesson {
  return {
    slug: 'god-loved-the-world',
    title: 'God loved the world',
    aim: 'Read John 3:16–18 and see ἵνα as purpose, distinct from the result clause with ὥστε.',
    practices: ['Mark ἠγάπησεν as the main verb, then bracket the ἵνα clause.', 'Say why ὥστε is result and ἵνα is purpose.'],
    passage: { reference: 'John 3:16–18', href: john3 },
    status: 'ready',
    notes: [
      {
        title: 'ἵνα of purpose',
        body: 'God loved the world and gave his Son. The ἵνα clause states the purpose: so that the one who believes should not perish but have eternal life. ὥστε introduces the result, that he gave his only Son; do not call ὥστε purpose. Inside the purpose clause, μὴ ἀπόληται and ἔχῃ are not the main verb. The main verb of the sentence is ἠγάπησεν, he loved.',
      },
    ],
    steps: [
      {
        title: 'God so loved',
        body: 'The sentence begins with οὕτως, so, and the main verb ἠγάπησεν, he loved. God loved the world. The result is introduced by ὥστε: that he gave his only Son.',
        lines: [
          { form: 'οὕτως γὰρ ἠγάπησεν ὁ θεὸς τὸν κόσμον', sound: 'HOO-toce gar ay-GA-pay-sen ho the-OS ton KOS-mon', gloss: 'for God so loved the world', note: 'ἠγάπησεν is the main verb', href: '/lexicon/G25' },
          { form: 'ὥστε τὸν υἱὸν τὸν μονογενῆ ἔδωκεν', sound: 'HO-ste ton hwee-ON ton mo-no-ghe-NAY E-do-ken', gloss: 'that he gave his only Son', note: 'ὥστε marks result', href: '/lexicon/G5620' },
        ],
      },
      {
        title: 'The purpose: that whoever believes',
        body: 'The ἵνα clause gives the purpose of the giving. Whoever believes in him should not perish but have eternal life. The verbs μὴ ἀπόληται and ἔχῃ stand inside the purpose clause.',
        lines: [
          { form: 'ἵνα πᾶς ὁ πιστεύων εἰς αὐτὸν μὴ ἀπόληται', sound: 'HEE-na PAS ho pee-STYOO-on ice ow-TON may a-PO-lay-tahee', gloss: 'that whoever believes in him should not perish', note: 'ἵνα of purpose', href: '/lexicon/G2443' },
          { form: 'ἀλλ᾽ ἔχῃ ζωὴν αἰώνιον', sound: 'all E-khay dzo-AYN ahee-O-nee-on', gloss: 'but have eternal life', href: '/lexicon/G2192' },
        ],
      },
      {
        title: 'Not to condemn, but to save',
        body: 'Verse 17 repeats the pattern with two ἵνα clauses. God did not send the Son into the world to condemn it, but in order that the world might be saved through him. The negative purpose comes first, then the positive.',
        lines: [
          { form: 'οὐ γὰρ ἀπέστειλεν ὁ θεὸς τὸν υἱὸν εἰς τὸν κόσμον ἵνα κρίνῃ τὸν κόσμον', sound: 'oo gar a-PE-stee-len ho the-OS ton hwee-ON ice ton KOS-mon HEE-na KREE-nay ton KOS-mon', gloss: 'for God did not send his Son into the world to condemn the world', href: '/lexicon/G2919' },
          { form: 'ἀλλ᾽ ἵνα σωθῇ ὁ κόσμος δι᾽ αὐτοῦ', sound: 'all HEE-na so-THAY ho KOS-mos dee ow-TOO', gloss: 'but in order that the world might be saved through him', href: '/lexicon/G4982' },
        ],
      },
    ],
    checks: [
      { prompt: 'Which clause states the purpose in verse 16?', answer: 'The ἵνα clause: that whoever believes should not perish but have eternal life.' },
      { prompt: 'What does ὥστε introduce, and what should you not call it?', answer: 'Result, that he gave his only Son; do not call it purpose.' },
      { prompt: 'What is the main verb of the sentence in verse 16?', answer: 'ἠγάπησεν, he loved.' },
    ],
  }
}

function lovedTheDarkness(): CourseLesson {
  return {
    slug: 'loved-the-darkness',
    title: 'People loved the darkness',
    aim: 'Read John 3:19–21 and meet the perfect ἐλήλυθεν, the light has come, an arrival that still stands.',
    practices: ['ἐλήλυθεν for an arrival that still stands', 'γάρ as the reason their works were evil'],
    passage: { reference: 'John 3:19–21', href: john3 },
    status: 'ready',
    notes: [
      {
        title: 'The perfect ἐλήλυθεν',
        body: 'ἐλήλυθεν is perfect: the light has come into the world, and that arrival still stands. Beside it the aorist ἠγάπησαν views people’s love for the darkness as a past act. The ὅτι gives the judgment: the light has come, and people loved the darkness. A separate γάρ clause gives the reason: their works were evil. ἦν is the verb of that reason. It is not inside the ὅτι.',
      },
    ],
    steps: [
      {
        title: 'The light has come',
        body: 'This is the judgment: the light has come into the world. The perfect ἐλήλυθεν presents the coming as an arrival whose effect remains. People, by contrast, loved the darkness rather than the light.',
        lines: [
          { form: 'αὕτη δέ ἐστιν ἡ κρίσις ὅτι τὸ φῶς ἐλήλυθεν εἰς τὸν κόσμον', sound: 'HOW-tay de ES-tin hay KREE-sis HO-tee to FOS e-LAY-loo-then ice ton KOS-mon', gloss: 'and this is the judgment: that the light has come into the world', note: 'perfect: has come, and stands', href: '/lexicon/G2064' },
          { form: 'καὶ ἠγάπησαν οἱ ἄνθρωποι μᾶλλον τὸ σκότος ἢ τὸ φῶς', sound: 'kahee ay-GA-pay-san hoy AN-thro-poy MAL-lon to SKO-tos AY to FOS', gloss: 'and people loved the darkness rather than the light', note: 'aorist: a past act', href: '/lexicon/G25' },
        ],
      },
      {
        title: 'Because their works were evil',
        body: 'γάρ gives the reason they loved the darkness. Their works were evil. ἦν is the verb of that reason. It stands outside the ὅτι. The ὅτι has already said the judgment: the light has come, and people loved the darkness.',
        lines: [
          { form: 'ἦν γὰρ αὐτῶν πονηρὰ τὰ ἔργα', sound: 'ayn gar ow-TON po-nay-RA ta ER-ga', gloss: 'for their works were evil', note: 'γάρ gives the reason. ἦν is its verb.', href: '/lexicon/G2041' },
        ],
      },
      {
        title: 'Hating the light, coming to the light',
        body: 'Everyone who does wicked things hates the light and does not come to it. The one who does what is true comes to the light. The purpose is that his works may be clearly seen to be carried out in God.',
        lines: [
          { form: 'πᾶς γὰρ ὁ φαῦλα πράσσων μισεῖ τὸ φῶς', sound: 'PAS gar ho FOW-la PRAS-son mee-SEE to FOS', gloss: 'for everyone who does wicked things hates the light', href: '/lexicon/G3404' },
          { form: 'ὁ δὲ ποιῶν τὴν ἀλήθειαν ἔρχεται πρὸς τὸ φῶς', sound: 'ho de poy-ON tayn a-LAY-thee-an ER-khe-tahee pros to FOS', gloss: 'but whoever does what is true comes to the light', href: '/lexicon/G2064' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the perfect ἐλήλυθεν add to the statement about the light?', answer: 'The light has come, and that arrival still stands.' },
      { prompt: 'How does ἠγάπησαν differ in aspect?', answer: 'It is aorist, viewing people\'s love for darkness as a past act.' },
      { prompt: 'What does μᾶλλον ἤ mean?', answer: 'Rather than.' },
    ],
  }
}

function heMustIncrease(): CourseLesson {
  return {
    slug: 'he-must-increase',
    title: 'He must increase',
    aim: 'Read John 3:22–30 and see δεῖ with an infinitive naming what must happen.',
    practices: ['Find both δεῖ clauses in verse 30 and name each infinitive.', 'Read verse 30 aloud and keep δεῖ as the verb that carries must.'],
    passage: { reference: 'John 3:22–30', href: john3 },
    status: 'ready',
    notes: [
      {
        title: 'δεῖ with an infinitive',
        body: 'δεῖ means it is necessary, must, and it takes an infinitive. ἐκεῖνον δεῖ αὐξάνειν: he must increase. ἐμὲ ἐλαττοῦσθαι: I must decrease. The infinitives αὐξάνειν and ἐλαττοῦσθαι are not the main verb by themselves; δεῖ carries the must.',
      },
    ],
    steps: [
      {
        title: 'Jesus baptizing in the Judean land',
        body: 'Jesus and his disciples go into the Judean countryside. He remains there with them and baptizes. John also is baptizing at Aenon, because water was plentiful there.',
        lines: [
          { form: 'ἦλθεν ὁ Ἰησοῦς καὶ οἱ μαθηταὶ αὐτοῦ εἰς τὴν Ἰουδαίαν γῆν', sound: 'AYL-then ho ee-ay-SOOS kahee hoy ma-thay-TAHEE ow-TOO ice tayn ee-oo-DAHEE-an GHAYN', gloss: 'Jesus and his disciples went into the Judean land', href: '/lexicon/G2064' },
          { form: 'ἦν δὲ καὶ ὁ Ἰωάννης βαπτίζων ἐν Αἰνὼν', sound: 'ayn de kahee ho ee-o-AN-nace bap-TEE-dzon en ahee-NON', gloss: 'and John also was baptizing at Aenon', href: '/lexicon/G907' },
        ],
      },
      {
        title: 'A person cannot receive unless',
        body: 'A discussion arises about purification, and they come to John. He answers that a person cannot receive even one thing unless it is given him from heaven. The condition is ἐὰν μή with the subjunctive ᾖ.',
        lines: [
          { form: 'οὐ δύναται ἄνθρωπος λαμβάνειν οὐδὲ ἓν', sound: 'oo DOO-na-tahee AN-thro-pos lam-BA-nin oo-DE HEN', gloss: 'a person cannot receive even one thing', href: '/lexicon/G2983' },
          { form: 'ἐὰν μὴ ᾖ δεδομένον αὐτῷ ἐκ τοῦ οὐρανοῦ', sound: 'e-AN may AY de-do-ME-non ow-TO ek too oo-ra-NOO', gloss: 'unless it is given him from heaven', href: '/lexicon/G1325' },
        ],
      },
      {
        title: 'He must increase',
        body: 'John calls himself the friend of the bridegroom. His joy is now complete. Then one δεῖ governs two infinitives: he must increase, and I must decrease.',
        lines: [
          { form: 'ἐκεῖνον δεῖ αὐξάνειν', sound: 'e-KEE-non DEE owx-A-nin', gloss: 'he must increase', note: 'δεῖ + αὐξάνειν', href: '/lexicon/G1163' },
          { form: 'ἐμὲ δὲ ἐλαττοῦσθαι', sound: 'e-ME de e-lat-TOOS-thahee', gloss: 'but I must decrease', note: 'The same δεῖ still governs this infinitive.', href: '/lexicon/G1642' },
        ],
      },
    ],
    checks: [
      { prompt: 'How many times is δεῖ written in verse 30, and what does it govern?', answer: 'Once. It governs both infinitives, αὐξάνειν and ἐλαττοῦσθαι.' },
      { prompt: 'Name the two infinitives that follow δεῖ.', answer: 'αὐξάνειν, to increase, and ἐλαττοῦσθαι, to decrease.' },
      { prompt: 'Are those infinitives the main verb?', answer: 'No; they depend on δεῖ, which carries the must.' },
    ],
  }
}

function theOneWhoBelieves(): CourseLesson {
  return {
    slug: 'the-one-who-believes',
    title: 'The one who believes',
    aim: 'Read John 3:31–36 and recognize the article with a participle, ὁ πιστεύων, the one who believes.',
    practices: ['Find each ὁ with a participle and give it a who gloss.', 'In verse 36, name the main verb of the clause about wrath.'],
    passage: { reference: 'John 3:31–36', href: john3 },
    status: 'ready',
    notes: [
      {
        title: 'Article plus participle',
        body: 'The article with a participle makes a noun-like phrase: ὁ πιστεύων, the one who believes, whoever believes. So ὁ δὲ ἀπειθῶν is the one who does not obey. In the last clause, μένει is the main verb: the wrath of God remains on him. Do not treat a verb inside a relative clause as the main verb.',
      },
    ],
    steps: [
      {
        title: 'The one from above',
        body: 'The one who comes from above is above all. The one who is of the earth belongs to the earth and speaks from the earth. The one who comes from heaven is above all. Each subject is an article with a participle.',
        lines: [
          { form: 'ὁ ἄνωθεν ἐρχόμενος ἐπάνω πάντων ἐστίν', sound: 'ho A-no-then er-KHO-me-nos e-PA-no PAN-ton es-TIN', gloss: 'the one who comes from above is above all', note: 'article + participle', href: '/lexicon/G2064' },
          { form: 'ὁ ὢν ἐκ τῆς γῆς ἐκ τῆς γῆς ἐστιν', sound: 'ho ON ek tays GHAYS ek tays GHAYS ES-tin', gloss: 'the one who is of the earth belongs to the earth', href: '/lexicon/G1093' },
        ],
      },
      {
        title: 'He bears witness',
        body: 'He bears witness to what he has seen and heard, yet no one receives his testimony. The one who receives it sets his seal that God is true. The relative clause ὃ ἑώρακεν καὶ ἤκουσεν is not the main verb.',
        lines: [
          { form: 'ὃ ἑώρακεν καὶ ἤκουσεν τοῦτο μαρτυρεῖ', sound: 'ho he-O-ra-ken kahee AY-koo-sen TOO-to mar-too-REE', gloss: 'he bears witness to what he has seen and heard', note: 'relative clause, not main verb', href: '/lexicon/G3140' },
          { form: 'ὁ λαβὼν αὐτοῦ τὴν μαρτυρίαν ἐσφράγισεν', sound: 'ho la-BON ow-TOO tayn mar-too-REE-an e-SFRA-ghee-sen', gloss: 'the one who received his testimony set his seal', href: '/lexicon/G4972' },
        ],
      },
      {
        title: 'The one who believes has life',
        body: 'The Father loves the Son and has given all things into his hand. The one who believes in the Son has eternal life. The one who does not obey will not see life; the wrath of God remains on him. μένει is the main verb of that last clause.',
        lines: [
          { form: 'ὁ πιστεύων εἰς τὸν υἱὸν ἔχει ζωὴν αἰώνιον', sound: 'ho pee-STYOO-on ice ton hwee-ON E-khee dzo-AYN ahee-O-nee-on', gloss: 'the one who believes in the Son has eternal life', note: 'article + participle', href: '/lexicon/G4100' },
          { form: 'ἡ ὀργὴ τοῦ θεοῦ μένει ἐπ᾽ αὐτόν', sound: 'hay or-GHAY too the-OO ME-nee ep ow-TON', gloss: 'the wrath of God remains on him', note: 'μένει is the main verb', href: '/lexicon/G3306' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the article with a participle do, as in ὁ πιστεύων?', answer: 'It makes a noun-like phrase: the one who believes, whoever believes.' },
      { prompt: 'In the last clause of verse 36, what is the main verb?', answer: 'μένει, remains.' },
      { prompt: 'What does ὁ ἀπειθῶν mean?', answer: 'The one who does not obey.' },
    ],
  }
}

function weariedFromTheJourney(): CourseLesson {
  return {
    slug: 'wearied-from-the-journey',
    title: 'Wearied from the journey',
    aim: 'Hear κεκοπιακώς as wearied, a state he was already in, and ἐκαθέζετο as he was sitting.',
    practices: ['Find κεκοπιακώς and say what state it names.', 'Find ἐκαθέζετο and say why it is not aorist.'],
    passage: { reference: 'John 4:1–6', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'The perfect participle names a state',
        body: 'κεκοπιακώς is a perfect participle: it does not say he grew weary at that moment but that he was in the state of having grown weary, wearied from the journey. The imperfect ἐκαθέζετο then pictures him sitting there in that state.',
      },
    ],
    steps: [
      {
        title: 'The setting',
        body: 'Jesus has left Judea and gone again into Galilee. The narrator adds that he had to pass through Samaria. That is background; the scene itself begins at the well.',
        lines: [
          { form: 'ἀφῆκεν τὴν Ἰουδαίαν', sound: 'a-FAY-ken tayn ee-oo-DAHEE-an', gloss: 'he left Judea', href: '/lexicon/G863' },
          { form: 'καὶ ἀπῆλθεν πάλιν εἰς τὴν Γαλιλαίαν', sound: 'kahee a-PAYL-then PA-lin ice tayn ga-lee-LAHEE-an', gloss: 'and went again into Galilee', href: '/lexicon/G565' },
        ],
      },
      {
        title: 'The well',
        body: 'Jacob\'s well was there. The narrator names it before he names Jesus, so the reader sees the place first. Then Jesus comes into view.',
        lines: [
          { form: 'ἦν δὲ ἐκεῖ πηγὴ τοῦ Ἰακώβ', sound: 'ayn de e-KEE pay-GHAY too ee-a-KOB', gloss: 'Jacob’s well was there', note: 'πηγή is a spring. The reader’s English is well.', href: '/lexicon/G2384' },
        ],
      },
      {
        title: 'Wearied, sitting',
        body: 'The participle κεκοπιακώς describes Jesus as wearied from the journey. The main verb ἐκαθέζετο is imperfect: he was sitting beside the spring. The hour is about the sixth.',
        lines: [
          { form: 'Ὁ οὖν Ἰησοῦς κεκοπιακὼς ἐκ τῆς ὁδοιπορίας', sound: 'ho oon ee-ay-SOOS ke-ko-pee-a-KOCE ek tays ho-doy-po-REE-as', gloss: 'So Jesus, wearied from the journey', href: '/lexicon/G2872' },
          { form: 'ἐκαθέζετο οὕτως ἐπὶ τῇ πηγῇ', sound: 'e-ka-THE-dze-to HOO-toce e-PEE tay pay-GHAY', gloss: 'was sitting beside the well', href: '/lexicon/G3779' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does κεκοπιακώς tell you about Jesus?', answer: 'He was in the state of being wearied from the journey, not growing weary at that moment.' },
      { prompt: 'What tense is ἐκαθέζετο, and what does it picture?', answer: 'Imperfect: he was sitting, an ongoing scene.' },
      { prompt: 'What does ἐκαθέζετο mean?', answer: 'He was sitting. It is imperfect, a scene that was going on.' },
    ],
  }
}

function giveMeADrink(): CourseLesson {
  return {
    slug: 'give-me-a-drink',
    title: 'Give me a drink',
    aim: 'Read δός μοι πεῖν as a command to one person: Give me a drink.',
    practices: ['Say δός and πεῖν together and give the sense.', 'Find οὐ μὴ διψήσει and say how strong the denial is.'],
    passage: { reference: 'John 4:7–15', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'A command to one person',
        body: 'δός is a command to one person: Give. πεῖν is to drink. Word for word, give me to drink. The reader’s English is Give me a drink. In the same scene, οὐ μὴ διψήσει is a strong not: he will never be thirsty again. The new form is δός.',
      },
    ],
    steps: [
      {
        title: 'At the well',
        body: 'A woman from Samaria comes to draw water. Jesus speaks to her with a short command and an infinitive. The disciples have gone into the city to buy food.',
        lines: [
          { form: 'λέγει αὐτῇ ὁ Ἰησοῦς', sound: 'LE-ghee ow-TAY ho ee-ay-SOOS', gloss: 'Jesus said to her', note: 'λέγει is present. The story’s English is said.', href: '/lexicon/G3004' },
          { form: 'δός μοι πεῖν', sound: 'DOS moy PIN', gloss: 'Give me a drink', note: 'A command to one person. Word for word: give me to drink.', href: '/lexicon/G4095' },
        ],
      },
      {
        title: 'Living water',
        body: 'Jesus answers her with a condition: if you knew the gift of God and who is speaking to you, you would have asked him. He would have given you living water. The woman hears only the water in the well.',
        lines: [
          { form: 'εἰ ᾔδεις τὴν δωρεὰν τοῦ θεοῦ', sound: 'ee AY-dice tayn do-re-AN too the-OO', gloss: 'if you knew the gift of God', href: '/lexicon/G1492' },
          { form: 'ἔδωκεν ἄν σοι ὕδωρ ζῶν', sound: 'E-do-ken an soy HOO-dor DZON', gloss: 'he would have given you living water', href: '/lexicon/G2198' },
        ],
      },
      {
        title: 'Never thirsty',
        body: 'Jesus contrasts the water of this well with the water he gives. The one who drinks his water will not thirst into the age; it becomes a spring of water leaping up to eternal life. The woman then asks for that water with the same command, δός.',
        lines: [
          { form: 'ὃς δ᾽ ἂν πίῃ ἐκ τοῦ ὕδατος οὗ ἐγὼ δώσω αὐτῷ', sound: 'HOS d an PEE-ay ek too HOO-da-tos HOO e-GOH DOH-soh ow-TOH', gloss: 'whoever drinks of the water that I will give him', href: '/lexicon/G1325' },
          { form: 'οὐ μὴ διψήσει εἰς τὸν αἰῶνα', sound: 'oo may dips-AY-see ice ton ahee-O-na', gloss: 'will never be thirsty again', note: 'A strong not. εἰς τὸν αἰῶνα is into the age.', href: '/lexicon/G1372' },
          { form: 'γενήσεται ἐν αὐτῷ πηγὴ ὕδατος', sound: 'ghe-NAY-se-tahee en ow-TO pay-GHAY HOO-da-tos', gloss: 'it will become in him a spring of water', href: '/lexicon/G1096' },
        ],
      },
    ],
    checks: [
      { prompt: 'To how many people is δός addressed?', answer: 'One person: Give.' },
      { prompt: 'What does πεῖν add to the request?', answer: 'It is the infinitive to drink: give me to drink.' },
      { prompt: 'What is the reader’s English of δός μοι πεῖν?', answer: 'Give me a drink. Word for word: give me to drink.' },
    ],
  }
}

function iWhoSpeakToYou(): CourseLesson {
  return {
    slug: 'i-who-speak-to-you',
    title: 'I who speak to you',
    aim: 'Read ἐγώ εἰμι ὁ λαλῶν σοι with εἰμί as the main verb and the article with participle naming the person.',
    practices: ['Find the main verb in ἐγώ εἰμι ὁ λαλῶν σοι.', 'Say what ὁ λαλῶν names.'],
    passage: { reference: 'John 4:16–26', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'The article and participle name the person',
        body: 'In ἐγώ εἰμι ὁ λαλῶν σοι, εἰμί is the main verb, and the article with the participle, ὁ λαλῶν, names the person: the one speaking to you. The English sense is I who speak to you am he.',
      },
    ],
    steps: [
      {
        title: 'Go, call, come',
        body: 'Jesus sends the woman back to her husband with three commands to one person: ὕπαγε, φώνησον, ἐλθέ. She answers that she has no husband, and Jesus agrees that she has spoken truly.',
        lines: [
          { form: 'ὕπαγε φώνησον τὸν ἄνδρα σου', sound: 'HOO-pa-ghe FO-nay-son ton AN-dra soo', gloss: 'Go, call your husband', href: '/lexicon/G5455' },
          { form: 'καὶ ἐλθὲ ἐνθάδε', sound: 'kahee el-THE en-THA-de', gloss: 'and come here', href: '/lexicon/G2064' },
        ],
      },
      {
        title: 'The place of worship',
        body: 'The woman turns the talk to worship: our fathers worshiped on this mountain, and you say the place is in Jerusalem. Jesus answers that an hour is coming when worship will not be tied to this mountain or to Jerusalem.',
        lines: [
          { form: 'οἱ πατέρες ἡμῶν ἐν τῷ ὄρει τούτῳ προσεκύνησαν', sound: 'hoy pa-TE-res hay-MON en to O-ree TOO-to pro-se-KOO-nay-san', gloss: 'our fathers worshiped on this mountain', href: '/lexicon/G4352' },
          { form: 'ἐν Ἱεροσολύμοις ἐστὶν ὁ τόπος', sound: 'en hee-e-ro-so-LOO-moice es-TIN ho TO-pos', gloss: 'in Jerusalem is the place', href: '/lexicon/G5117' },
        ],
      },
      {
        title: 'The I am line',
        body: 'The woman says she knows Messiah is coming. Jesus answers with the line of this lesson. The article and participle identify him as the one speaking; εἰμί carries the sentence.',
        lines: [
          { form: 'οἶδα ὅτι Μεσσίας ἔρχεται', sound: 'OY-da HO-tee mes-SEE-as ER-khe-tahee', gloss: 'I know that Messiah is coming', href: '/lexicon/G2064' },
          { form: 'ἐγώ εἰμι ὁ λαλῶν σοι', sound: 'e-GO ee-MEE ho la-LON soy', gloss: 'I who speak to you am he', href: '/lexicon/G2980' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of ἐγώ εἰμι ὁ λαλῶν σοι?', answer: 'εἰμί, I am.' },
      { prompt: 'What does ὁ λαλῶν σοι name?', answer: 'The person: the one speaking to you.' },
      { prompt: 'What are the three commands in verse 16?', answer: 'ὕπαγε, φώνησον, ἐλθέ: Go, call, come.' },
    ],
  }
}

function comeSeeAMan(): CourseLesson {
  return {
    slug: 'come-see-a-man',
    title: 'Come, see a man',
    aim: 'Read δεῦτε ἴδετε as two commands to the townspeople and μήτι οὗτός ἐστιν as her open question.',
    practices: ['Say δεῦτε and ἴδετε and give the sense of each.', 'Find the main verb in μήτι οὗτός ἐστιν ὁ χριστός.'],
    passage: { reference: 'John 4:27–30', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'Two commands to the townspeople',
        body: 'δεῦτε and ἴδετε are both commands addressed to more than one person: Come, see. The woman\'s question μήτι οὗτός ἐστιν ὁ χριστός means Can this be the Christ? It is a real question, not a statement that the answer is no.',
      },
    ],
    steps: [
      {
        title: 'The disciples return',
        body: 'The disciples come back and are surprised that he is talking with a woman. No one asks what he wants or why he is speaking with her. The scene stays quiet.',
        lines: [
          { form: 'ἦλθαν οἱ μαθηταὶ αὐτοῦ', sound: 'AYL-than hoy ma-thay-TAHEE ow-TOO', gloss: 'his disciples came', href: '/lexicon/G2064' },
          { form: 'καὶ ἐθαύμαζον ὅτι μετὰ γυναικὸς ἐλάλει', sound: 'kahee e-THOW-ma-dzon HO-tee me-TA goo-nahee-KOS e-LA-lee', gloss: 'and they marveled that he was talking with a woman', href: '/lexicon/G2980' },
        ],
      },
      {
        title: 'She leaves the jar',
        body: 'The woman leaves her water jar and goes into the town. She speaks to the people there, not to the disciples. Her words are short and direct.',
        lines: [
          { form: 'Ἀφῆκεν οὖν τὴν ὑδρίαν αὐτῆς ἡ γυνὴ', sound: 'a-FAY-ken oon tayn hoo-DREE-an ow-TACE hay goo-NAY', gloss: 'So the woman left her water jar', href: '/lexicon/G863' },
          { form: 'καὶ ἀπῆλθεν εἰς τὴν πόλιν', sound: 'kahee a-PAYL-then ice tayn PO-lin', gloss: 'and went away into the town', href: '/lexicon/G565' },
        ],
      },
      {
        title: 'Come and see',
        body: 'She calls the townspeople with two commands. Then she names the man and asks her question. The last line shows the town coming out to him.',
        lines: [
          { form: 'δεῦτε ἴδετε ἄνθρωπον', sound: 'DYOO-te EE-de-te AN-thro-pon', gloss: 'Come, see a man', href: '/lexicon/G1492' },
          { form: 'ὃς εἶπέν μοι πάντα ὅσα ἐποίησα', sound: 'HOS EE-pen moy PAN-ta HO-sa e-POY-ay-sa', gloss: 'who told me all that I did', href: '/lexicon/G4160' },
          { form: 'μήτι οὗτός ἐστιν ὁ χριστός', sound: 'MAY-tee HOO-tos ES-tin ho khris-TOS', gloss: 'Can this be the Christ?', href: '/lexicon/G5547' },
        ],
      },
    ],
    checks: [
      { prompt: 'To how many people are δεῦτε and ἴδετε addressed?', answer: 'More than one: the townspeople.' },
      { prompt: 'What is the main verb in μήτι οὗτός ἐστιν ὁ χριστός?', answer: 'ἐστιν, is.' },
      { prompt: 'Does μήτι force the answer no?', answer: 'No. It is an open question: Can this be the Christ?' },
    ],
  }
}

function myFood(): CourseLesson {
  return {
    slug: 'my-food',
    title: 'My food',
    aim: 'Read ἐμὸν βρῶμά ἐστιν with ἐστιν as the main verb and the ἵνα clause telling what the food is.',
    practices: ['Find the main verb in ἐμὸν βρῶμά ἐστιν ἵνα ποιήσω.', 'Say what the ἵνα clause does here.'],
    passage: { reference: 'John 4:31–38', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'The ἵνα clause tells the content',
        body: 'In ἐμὸν βρῶμά ἐστιν ἵνα ποιήσω τὸ θέλημα, the main verb is ἐστιν. The ἵνα clause tells what the food is: to do the will of the one who sent him. It is not a purpose clause, and ποιήσω is not the main verb.',
      },
    ],
    steps: [
      {
        title: 'Eat, Rabbi',
        body: 'The disciples urge him to eat. He answers that he has food to eat that they do not know about. They wonder whether someone brought him something.',
        lines: [
          { form: 'ῥαββί φάγε', sound: 'hrab-BEE FA-ghe', gloss: 'Rabbi, eat', href: '/lexicon/G5315' },
          { form: 'ἐγὼ βρῶσιν ἔχω φαγεῖν ἣν ὑμεῖς οὐκ οἴδατε', sound: 'e-GO BRO-sin E-kho fa-GHIN hayn hoo-MICE ook OY-da-te', gloss: 'I have food to eat that you do not know', href: '/lexicon/G1492' },
        ],
      },
      {
        title: 'My food is',
        body: 'Jesus explains his food. ἐμόν agrees with βρῶμα, my food, and ἐστιν is the main verb. The ἵνα clause then fills out what that food is.',
        lines: [
          { form: 'ἐμὸν βρῶμά ἐστιν', sound: 'e-MON BRO-ma ES-tin', gloss: 'my food is', href: '/lexicon/G1033' },
          { form: 'ἵνα ποιήσω τὸ θέλημα τοῦ πέμψαντός με', sound: 'HEE-na poy-AY-so to THE-lay-ma too PEM-psan-tos me', gloss: 'to do the will of the one who sent me', href: '/lexicon/G3992' },
        ],
      },
      {
        title: 'Fields white',
        body: 'He points to the harvest. The fields are already white for harvest, and the reaper gathers fruit for eternal life. The saying holds: one sows and another reaps.',
        lines: [
          { form: 'ἐπάρατε τοὺς ὀφθαλμοὺς ὑμῶν', sound: 'e-PA-ra-te tooce o-fthal-MOOCE hoo-MON', gloss: 'lift up your eyes', href: '/lexicon/G1869' },
          { form: 'λευκαί εἰσιν πρὸς θερισμόν', sound: 'lyoo-KAHEE ee-SIN pros the-ris-MON', gloss: 'they are white for harvest', href: '/lexicon/G2326' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of ἐμὸν βρῶμά ἐστιν ἵνα ποιήσω;', answer: 'ἐστιν, is.' },
      { prompt: 'What does the ἵνα clause do here?', answer: 'It tells the content of the food: to do the will of the one who sent him.' },
      { prompt: 'What does ἐμόν mean, and which noun does it go with?', answer: 'My. It goes with βρῶμα, food. ἐμὸν βρῶμά ἐστιν is my food is.' },
    ],
  }
}

function saviorOfTheWorld(): CourseLesson {
  return {
    slug: 'savior-of-the-world',
    title: 'The Savior of the world',
    aim: 'Read the perfect ἀκηκόαμεν as a hearing that still stands, with αὐτοί emphatic.',
    practices: ['Say what ἀκηκόαμεν adds beyond a simple past.', 'Find the emphatic pronoun in αὐτοὶ γὰρ ἀκηκόαμεν.'],
    passage: { reference: 'John 4:39–42', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'A hearing that still stands',
        body: 'ἀκηκόαμεν is perfect: we have heard, and that hearing still stands. αὐτοί is emphatic, we ourselves. The ὅτι clause then gives what they know: this one is truly the Savior of the world. ἐστιν inside that ὅτι is not the main verb of ἀκηκόαμεν.',
      },
    ],
    steps: [
      {
        title: 'Many believed',
        body: 'Many Samaritans from that town believe because of the woman\'s word. She had said that he told her all that she did. Her testimony is the first reason given.',
        lines: [
          { form: 'πολλοὶ ἐπίστευσαν εἰς αὐτὸν τῶν Σαμαριτῶν', sound: 'pol-LOY e-PEE-styoo-san ice ow-TON ton sa-ma-ree-TON', gloss: 'many of the Samaritans believed in him', href: '/lexicon/G4100' },
          { form: 'διὰ τὸν λόγον τῆς γυναικὸς μαρτυρούσης', sound: 'dee-A ton LO-gon tays goo-nahee-KOS mar-too-ROO-sace', gloss: 'because of the word of the woman testifying', href: '/lexicon/G3140' },
        ],
      },
      {
        title: 'They ask him to stay',
        body: 'When the Samaritans come to him, they ask him to remain with them. He stays two days. During that time many more believe because of his own word.',
        lines: [
          { form: 'ἠρώτων αὐτὸν μεῖναι παρ᾽ αὐτοῖς', sound: 'ay-RO-ton ow-TON MEE-nahee par ow-TOICE', gloss: 'they asked him to stay with them', href: '/lexicon/G3306' },
          { form: 'καὶ ἔμεινεν ἐκεῖ δύο ἡμέρας', sound: 'kahee E-mee-nen e-KEE DOO-o hay-ME-ras', gloss: 'and he stayed there two days', href: '/lexicon/G3306' },
        ],
      },
      {
        title: 'We have heard for ourselves',
        body: 'They tell the woman that their faith no longer rests on her talk alone. They themselves have heard, and they know. The confession closes the scene.',
        lines: [
          { form: 'αὐτοὶ γὰρ ἀκηκόαμεν', sound: 'ow-TOY gar a-kay-KO-a-men', gloss: 'for we have heard for ourselves', href: '/lexicon/G191' },
          { form: 'καὶ οἴδαμεν ὅτι οὗτός ἐστιν ἀληθῶς ὁ σωτὴρ τοῦ κόσμου', sound: 'kahee OY-da-men HO-tee HOO-tos ES-tin a-lay-THOCE ho so-TAYR too KOS-moo', gloss: 'and we know that this one is truly the Savior of the world', href: '/lexicon/G1492' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the perfect ἀκηκόαμεν add?', answer: 'We have heard, and that hearing still stands.' },
      { prompt: 'What does αὐτοί emphasize?', answer: 'We ourselves, over against the woman\'s testimony.' },
      { prompt: 'In οἴδαμεν ὅτι οὗτός ἐστιν, is ἐστιν the main verb of ἀκηκόαμεν?', answer: 'No. It stands inside the ὅτι clause.' },
    ],
  }
}

function noHonorAtHome(): CourseLesson {
  return {
    slug: 'no-honor-at-home',
    title: 'No honor at home',
    aim: 'Read πατρίς, hometown, and τιμὴν οὐκ ἔχει with τιμήν as the object of ἔχει.',
    practices: ['Find πατρίς and give its sense.', 'Say what case τιμήν is and why.'],
    passage: { reference: 'John 4:43–45', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'Hometown and honor',
        body: 'πατρίς means hometown, the place of one\'s own people: ἐν τῇ ἰδίᾳ πατρίδι, in his own hometown. τιμήν is accusative, the object of ἔχει: he has no honor. The ὅτι clause reports what Jesus had testified; ἔχει inside it is not the main verb of ἐμαρτύρησεν.',
      },
    ],
    steps: [
      {
        title: 'Out of Samaria',
        body: 'After the two days Jesus leaves for Galilee. The narrator marks the move with a simple verb and a destination.',
        lines: [
          { form: 'Μετὰ δὲ τὰς δύο ἡμέρας ἐξῆλθεν ἐκεῖθεν', sound: 'me-TA de tas DOO-o hay-ME-ras ex-AYL-then e-KEE-then', gloss: 'After the two days he went out from there', href: '/lexicon/G1831' },
          { form: 'εἰς τὴν Γαλιλαίαν', sound: 'ice tayn ga-lee-LAHEE-an', gloss: 'into Galilee', href: '/lexicon/G1056' },
        ],
      },
      {
        title: 'His own hometown',
        body: 'The narrator recalls what Jesus himself had testified. A prophet has no honor in his own hometown. The noun πατρίς names that place, and τιμήν is what is lacking.',
        lines: [
          { form: 'αὐτὸς γὰρ Ἰησοῦς ἐμαρτύρησεν', sound: 'ow-TOS gar ee-ay-SOOS e-mar-TOO-ray-sen', gloss: 'for Jesus himself testified', href: '/lexicon/G3140' },
          { form: 'ὅτι προφήτης ἐν τῇ ἰδίᾳ πατρίδι τιμὴν οὐκ ἔχει', sound: 'HO-tee pro-FAY-tace en tay ee-DEE-a pa-TREE-dee tee-MAYN ook E-khee', gloss: 'that a prophet has no honor in his own hometown', href: '/lexicon/G2192' },
        ],
      },
      {
        title: 'Welcomed in Galilee',
        body: 'When he comes to Galilee, the Galileans welcome him. They had seen what he did in Jerusalem at the feast, and they too had gone to the feast.',
        lines: [
          { form: 'ἐδέξαντο αὐτὸν οἱ Γαλιλαῖοι', sound: 'e-DEX-an-to ow-TON hoy ga-lee-LAHEE-oy', gloss: 'the Galileans welcomed him', href: '/lexicon/G1209' },
          { form: 'πάντα ἑωρακότες ὅσα ἐποίησεν ἐν Ἱεροσολύμοις', sound: 'PAN-ta he-o-ra-KO-tes HO-sa e-POY-ay-sen en hee-e-ro-so-LOO-moice', gloss: 'having seen all that he did in Jerusalem', href: '/lexicon/G4160' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does πατρίς mean here?', answer: 'Hometown, the place of his own people.' },
      { prompt: 'What case is τιμήν, and why?', answer: 'Accusative, the object of ἔχει.' },
      { prompt: 'Is ἔχει the main verb of ἐμαρτύρησεν?', answer: 'No. It stands inside the ὅτι clause.' },
    ],
  }
}

function yourSonLives(): CourseLesson {
  return {
    slug: 'your-son-lives',
    title: 'Your son lives',
    aim: 'Read ζῇ as present, Go; your son lives, and πορεύου as a command to one person.',
    practices: ['Say the sense of πορεύου ὁ υἱός σου ζῇ.', 'Find ἐπίστευσεν and say what tense it is.'],
    passage: { reference: 'John 4:46–54', href: john4 },
    status: 'ready',
    notes: [
      {
        title: 'Present ζῇ, future sense',
        body: 'In πορεύου ὁ υἱός σου ζῇ the verb ζῇ is present: your son lives. The English sense is Go; your son will live. Say both: the Greek is present, the reader\'s English is future. πορεύου is a command to one person, Go.',
      },
    ],
    steps: [
      {
        title: 'The official comes',
        body: 'Jesus comes again to Cana, where he had made the water wine. An official in Capernaum has a son who is ill. He hears that Jesus has come and goes to ask him to come down and heal the boy.',
        lines: [
          { form: 'ἦν τις βασιλικὸς οὗ ὁ υἱὸς ἠσθένει ἐν Καφαρναούμ', sound: 'ayn tis ba-see-lee-KOS HOO ho hwee-OS ays-THE-nee en ka-far-na-OOM', gloss: 'there was an official whose son was ill in Capernaum', href: '/lexicon/G770' },
          { form: 'ἠρώτα ἵνα καταβῇ καὶ ἰάσηται αὐτοῦ τὸν υἱόν', sound: 'ay-RO-ta HEE-na ka-ta-BAY kahee ee-A-say-tahee ow-TOO ton hwee-ON', gloss: 'he asked that he come down and heal his son', href: '/lexicon/G2390' },
        ],
      },
      {
        title: 'Go; your son lives',
        body: 'Jesus says the word, and the man believes it. The command πορεύου is to one person. The verb ζῇ is present, though the English sense is future. The man goes on his way.',
        lines: [
          { form: 'πορεύου ὁ υἱός σου ζῇ', sound: 'po-RYOO-oo ho hwee-OS soo DZAY', gloss: 'Go; your son lives (will live)', href: '/lexicon/G2198' },
          { form: 'ἐπίστευσεν ὁ ἄνθρωπος τῷ λόγῳ', sound: 'e-PEE-styoo-sen ho AN-thro-pos to LO-go', gloss: 'the man believed the word', href: '/lexicon/G4100' },
        ],
      },
      {
        title: 'The hour',
        body: 'On the way down his servants meet him with the news that the boy lives. He asks the hour, and they name it. He knows that was the hour Jesus spoke, and he and his whole house believe.',
        lines: [
          { form: 'οἱ δοῦλοι αὐτοῦ ὑπήντησαν αὐτῷ', sound: 'hoy DOO-loy ow-TOO hoo-PAYN-tay-san ow-TO', gloss: 'his servants met him', href: '/lexicon/G5221' },
          { form: 'λέγοντες ὅτι ὁ παῖς αὐτοῦ ζῇ', sound: 'LE-gon-tes HO-tee ho PAHEECE ow-TOO DZAY', gloss: 'saying that his son was recovering', note: 'ζῇ is the same present, he lives. The reader’s English of this report is was recovering.', href: '/lexicon/G2198' },
          { form: 'καὶ ἐπίστευσεν αὐτὸς καὶ ἡ οἰκία αὐτοῦ ὅλη', sound: 'kahee e-PEE-styoo-sen ow-TOS kahee hay oy-KEE-a ow-TOO HO-lay', gloss: 'and he himself believed, and his whole house', href: '/lexicon/G4100' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ζῇ, and what is the English sense?', answer: 'Present: your son lives. The English sense is will live.' },
      { prompt: 'To how many people is πορεύου addressed?', answer: 'One person: Go.' },
      { prompt: 'What tense is ἐπίστευσεν?', answer: 'Aorist: the man believed.' },
    ],
  }
}

function doYouWantToBeWell(): CourseLesson {
  return {
    slug: 'do-you-want-to-be-well',
    title: 'Do you want to be healed?',
    aim: 'Read the question θέλεις with the infinitive γενέσθαι, and hear the three commands that follow.',
    practices: ['Say θέλεις ὑγιὴς γενέσθαι aloud, then give the sense: do you want to become well?', 'Read the three commands ἔγειρε ἆρον περιπάτει and match each to get up, take up, walk.'],
    passage: { reference: 'John 5:1–9', href: john5 },
    status: 'ready',
    notes: [
      {
        title: 'θέλεις with an infinitive',
        body: 'θέλεις means you want, and a second verb can follow it as an infinitive: θέλεις ὑγιὴς γενέσθαι, you want to become well. The reader\'s English is Do you want to be healed? ὑγιής names the state, well, and γενέσθαι is become. The wanting is the main verb; the becoming rides on the infinitive.',
      },
    ],
    steps: [
      {
        title: 'The question',
        body: 'Jesus sees the man lying there and knows he has already been there a long time. He asks one question. θέλεις is the verb of the question. γενέσθαι is the infinitive, to become.',
        lines: [
          { form: 'λέγει αὐτῷ', sound: 'LE-ghee ow-TO', gloss: 'he said to him', note: 'λέγει is present. The story’s English is said.', href: '/lexicon/G3004' },
          { form: 'θέλεις ὑγιὴς γενέσθαι', sound: 'THE-lice hoo-ghee-ACE ghe-NES-thahee', gloss: 'do you want to become well?', note: 'θέλεις is the main verb; γενέσθαι is the infinitive.', href: '/lexicon/G2309' },
        ],
      },
      {
        title: 'The man\'s answer',
        body: 'The sick man answers with his situation, not with yes or no. He has no one to put him into the pool. He names the problem, and the reader hears the wait behind it.',
        lines: [
          { form: 'ἀπεκρίθη αὐτῷ ὁ ἀσθενῶν', sound: 'a-pe-KREE-thay ow-TO ho as-the-NON', gloss: 'the sick man answered him', href: '/lexicon/G770' },
          { form: 'ἄνθρωπον οὐκ ἔχω', sound: 'AN-thro-pon ook E-kho', gloss: 'I have no one', note: 'ἔχω is the main verb here.', href: '/lexicon/G2192' },
        ],
      },
      {
        title: 'The commands',
        body: 'Jesus does not discuss the pool. He speaks three commands. Each one is a single verb in the imperative, and each one answers the question he just asked.',
        lines: [
          { form: 'ἔγειρε', sound: 'E-ghee-re', gloss: 'get up', href: '/lexicon/G1453' },
          { form: 'ἆρον τὸν κράβαττόν σου', sound: 'A-ron ton KRA-bat-ton soo', gloss: 'take up your bed', href: '/lexicon/G142' },
          { form: 'καὶ περιπάτει', sound: 'kahee pe-ree-PA-tee', gloss: 'and walk', href: '/lexicon/G4043' },
        ],
      },
    ],
    checks: [
      { prompt: 'In θέλεις ὑγιὴς γενέσθαι, which word is the main verb, and which is the infinitive?', answer: 'θέλεις is the main verb (you want); γενέσθαι is the infinitive (to become).' },
      { prompt: 'What does ὑγιής mean in this question?', answer: 'Well. The reader’s English is healed: Do you want to be healed?' },
      { prompt: 'Give the sense of ἔγειρε ἆρον τὸν κράβαττόν σου καὶ περιπάτει.', answer: 'Get up, take up your bed, and walk.' },
    ],
  }
}

function itIsNotLawful(): CourseLesson {
  return {
    slug: 'it-is-not-lawful',
    title: 'It is not lawful',
    aim: 'Read ἔξεστιν with an infinitive, and follow the exchange that leads to the charge about the Sabbath.',
    practices: ['Say οὐκ ἔξεστίν σοι ἆραι τὸν κράβαττόν σου and give the sense: it is not lawful for you to take up your bed.', 'Read ὁ πατήρ μου ἕως ἄρτι ἐργάζεται and match it to my Father is working until now.'],
    passage: { reference: 'John 5:10–18', href: john5 },
    status: 'ready',
    notes: [
      {
        title: 'ἔξεστιν with an infinitive',
        body: 'ἔξεστιν means it is lawful, and the person is in the dative: οὐκ ἔξεστίν σοι, it is not lawful for you. The action comes as an infinitive, ἆραι, to take up. ἔξεστιν is the main verb; ἆραι is not. The reader\'s English keeps it as it is not lawful for you to take up your bed.',
      },
    ],
    steps: [
      {
        title: 'The charge',
        body: 'The Jews speak to the man who had been healed. They name the day and then state the rule. The main verb is ἔξεστιν, and the taking up hangs on the infinitive.',
        lines: [
          { form: 'σάββατόν ἐστιν', sound: 'SAB-ba-ton ES-tin', gloss: 'it is the Sabbath', href: '/lexicon/G4521' },
          { form: 'οὐκ ἔξεστίν σοι ἆραι τὸν κράβαττόν σου', sound: 'ook EX-e-stin soy A-rahee ton KRA-bat-ton soo', gloss: 'it is not lawful for you to take up your bed', note: 'ἔξεστιν is the main verb; ἆραι is the infinitive.', href: '/lexicon/G142' },
        ],
      },
      {
        title: 'The man\'s defense',
        body: 'He answers by pointing to the one who healed him. ὁ ποιήσας is a participle: the one who made me well. It is not a new main verb. That man told him what to do, and he did it.',
        lines: [
          { form: 'ὁ ποιήσας με ὑγιῆ', sound: 'ho poy-AY-sas me hoo-ghee-AY', gloss: 'the one who made me well', href: '/lexicon/G4160' },
          { form: 'ἐκεῖνός μοι εἶπεν', sound: 'e-KEE-nos moy EE-pen', gloss: 'that man said to me', href: '/lexicon/G2036' },
        ],
      },
      {
        title: 'The saying about the Father',
        body: 'Jesus answers the charge with a claim about his Father. The working has not stopped. The reader\'s English is my Father is working until now, and I am working.',
        lines: [
          { form: 'ὁ πατήρ μου', sound: 'ho pa-TAYR moo', gloss: 'my Father', href: '/lexicon/G3962' },
          { form: 'ἕως ἄρτι ἐργάζεται', sound: 'HE-os AR-tee er-GA-dze-tahee', gloss: 'is working until now', href: '/lexicon/G2038' },
          { form: 'κἀγὼ ἐργάζομαι', sound: 'ka-GO er-GA-dzo-mahee', gloss: 'and I am working', href: '/lexicon/G2038' },
        ],
      },
    ],
    checks: [
      { prompt: 'In οὐκ ἔξεστίν σοι ἆραι, which word carries the main statement, and what does it mean?', answer: 'ἔξεστιν — it is lawful. With οὐκ it is not lawful.' },
      { prompt: 'What case is σοι, and how does the English show it?', answer: 'Dative; English shows it as for you — it is not lawful for you.' },
      { prompt: 'Give the sense of ὁ πατήρ μου ἕως ἄρτι ἐργάζεται.', answer: 'My Father is working until now.' },
    ],
  }
}

function nothingOfHimself(): CourseLesson {
  return {
    slug: 'nothing-of-himself',
    title: 'Nothing of himself',
    aim: 'Read ἀφ᾽ ἑαυτοῦ and see how the Son\'s doing is measured by the Father.',
    practices: ['Say οὐ δύναται ὁ υἱὸς ποιεῖν ἀφ᾽ ἑαυτοῦ οὐδέν and give the sense: the Son can do nothing of himself.', 'Read ὁ πατὴρ φιλεῖ τὸν υἱὸν and match it to the Father loves the Son.'],
    passage: { reference: 'John 5:19–23', href: john5 },
    status: 'ready',
    notes: [
      {
        title: 'ἀφ᾽ ἑαυτοῦ, of himself',
        body: 'ἑαυτοῦ is genitive, of himself. With ἀπό it is ἀφ᾽ ἑαυτοῦ, from himself. The reader’s English is of his own accord. Say both. δύναται is the main verb, can. ποιεῖν is the infinitive, to do.',
      },
    ],
    steps: [
      {
        title: 'The Son can do nothing of himself',
        body: 'Jesus begins with a solemn formula, then states the limit. The main verb is δύναται, can. What he can do is expressed by the infinitive ποιεῖν, and the measure is ἀφ᾽ ἑαυτοῦ.',
        lines: [
          { form: 'οὐ δύναται ὁ υἱὸς ποιεῖν', sound: 'oo DOO-na-tahee ho hwee-OS poy-IN', gloss: 'the Son cannot do', note: 'δύναται is the main verb; ποιεῖν is the infinitive.', href: '/lexicon/G1410' },
          { form: 'ἀφ᾽ ἑαυτοῦ οὐδέν', sound: 'af he-ow-TOO oo-DEN', gloss: 'nothing of himself', note: 'Genitive: of himself. The reader’s English is of his own accord.', href: '/lexicon/G3762' },
        ],
      },
      {
        title: 'What he sees the Father doing',
        body: 'The Son does what he sees. The conditional clause ἐὰν μή τι βλέπῃ sets the condition; it is not the main verb of the sentence. The main statement remains οὐ δύναται.',
        lines: [
          { form: 'ἐὰν μή τι βλέπῃ τὸν πατέρα ποιοῦντα', sound: 'e-AN may tee BLE-pay ton pa-TE-ra poy-OON-ta', gloss: 'unless he sees the Father doing something', href: '/lexicon/G4160' },
          { form: 'ταῦτα καὶ ὁ υἱὸς ὁμοίως ποιεῖ', sound: 'TOW-ta kahee ho hwee-OS ho-MOY-oce poy-EE', gloss: 'these things the Son also does likewise', href: '/lexicon/G4160' },
        ],
      },
      {
        title: 'The Father loves and shows',
        body: 'The Father shows him all things. Greater works than these will he show him. The Son does what he sees the Father doing.',
        lines: [
          { form: 'πάντα δείκνυσιν αὐτῷ', sound: 'PAN-ta DIK-noo-sin ow-TO', gloss: 'he shows him all things', href: '/lexicon/G1166' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἀφ᾽ ἑαυτοῦ mean, and what English sense does the reader follow?', answer: 'Of himself. ἑαυτοῦ is genitive. The reader’s English is of his own accord.' },
      { prompt: 'In οὐ δύναται ὁ υἱὸς ποιεῖν, which is the main verb and which is the infinitive?', answer: 'δύναται is the main verb (can); ποιεῖν is the infinitive (to do).' },
      { prompt: 'In ἐὰν μή τι βλέπῃ, is βλέπῃ the main verb of the sentence?', answer: 'No — it stands inside the conditional clause ἐὰν μή; the main verb is δύναται.' },
    ],
  }
}

function hasPassedFromDeath(): CourseLesson {
  return {
    slug: 'has-passed-from-death',
    title: 'He has passed from death',
    aim: 'Read the perfect μεταβέβηκεν and the two futures that follow it.',
    practices: ['Say μεταβέβηκεν ἐκ τοῦ θανάτου εἰς τὴν ζωήν and give the sense: he has passed from death into life.', 'Read ἀκούσουσιν and ζήσουσιν and match them to they will hear and they will live.'],
    passage: { reference: 'John 5:24–29', href: john5 },
    status: 'ready',
    notes: [
      {
        title: 'The perfect μεταβέβηκεν',
        body: 'μεταβέβηκεν is perfect: he has passed. The crossing happened and its result stands — the person is now on the other side, from death into life. The reader\'s English keeps the has. The present ἔρχεται ὥρα καὶ νῦν ἐστιν sets the hour as coming and already here.',
      },
    ],
    steps: [
      {
        title: 'The saying about the believer',
        body: 'The frame is λέγω ὑμῖν, I say to you. Inside ὅτι the one who hears and believes is described; those participles are not the main verb of the frame. The main statement is ἔχει ζωὴν αἰώνιον, and then the perfect.',
        lines: [
          { form: 'ἔχει ζωὴν αἰώνιον', sound: 'E-khee dzo-AYN ahee-O-nee-on', gloss: 'he has eternal life', href: '/lexicon/G2192' },
          { form: 'εἰς κρίσιν οὐκ ἔρχεται', sound: 'ice KREE-sin ook ER-khe-tahee', gloss: 'he does not come into judgment', href: '/lexicon/G2064' },
          { form: 'μεταβέβηκεν ἐκ τοῦ θανάτου εἰς τὴν ζωήν', sound: 'me-ta-BE-bay-ken ek too tha-NA-too ice tayn dzo-AYN', gloss: 'he has passed from death into life', note: 'perfect: the crossing stands', href: '/lexicon/G3327' },
        ],
      },
      {
        title: 'The hour',
        body: 'A second solemn saying names the hour. It is coming and is now here. In that hour the dead will hear, and those who hear will live.',
        lines: [
          { form: 'ἔρχεται ὥρα καὶ νῦν ἐστιν', sound: 'ER-khe-tahee HO-ra kahee noon ES-tin', gloss: 'an hour is coming and is now here', href: '/lexicon/G2064' },
          { form: 'οἱ νεκροὶ ἀκούσουσιν', sound: 'hoy ne-KROY a-KOO-soo-sin', gloss: 'the dead will hear', note: 'future', href: '/lexicon/G191' },
          { form: 'οἱ ἀκούσαντες ζήσουσιν', sound: 'hoy a-KOO-san-tes DZAY-soo-sin', gloss: 'those who hear will live', note: 'future', href: '/lexicon/G2198' },
        ],
      },
      {
        title: 'Life in himself',
        body: 'The Father has life in himself, and he gave the Son to have life in himself. He also gave him authority to do judgment. The comparison ὥσπερ ... οὕτως holds the two halves together.',
        lines: [
          { form: 'ὁ πατὴρ ἔχει ζωὴν ἐν ἑαυτῷ', sound: 'ho pa-TAYR E-khee dzo-AYN en he-ow-TO', gloss: 'the Father has life in himself', href: '/lexicon/G2192' },
          { form: 'οὕτως καὶ τῷ υἱῷ ἔδωκεν ζωὴν ἔχειν ἐν ἑαυτῷ', sound: 'HOO-toce kahee to hwee-O E-do-ken dzo-AYN E-khin en he-ow-TO', gloss: 'so he gave the Son also to have life in himself', href: '/lexicon/G2192' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the perfect μεταβέβηκεν add that a simple past would not?', answer: 'It says he has passed, and the result stands: he is now in life, across from death.' },
      { prompt: 'What tense are ἀκούσουσιν and ζήσουσιν, and how do you render them?', answer: 'Future — they will hear, they will live.' },
      { prompt: 'In λέγω ὑμῖν ὅτι ὁ τὸν λόγον μου ἀκούων ... ἔχει ζωήν, what is the main verb of the frame?', answer: 'λέγω, I say. The participle ἀκούων is inside the ὅτι clause.' },
    ],
  }
}

function theWorksBearWitness(): CourseLesson {
  return {
    slug: 'the-works-bear-witness',
    title: 'The works bear witness',
    aim: 'Read τὰ ἔργα with the singular μαρτυρεῖ and see the works testify as one.',
    practices: ['Say αὐτὰ τὰ ἔργα ἃ ποιῶ μαρτυρεῖ περὶ ἐμοῦ and give the sense: the very works that I am doing bear witness about me.', 'Read ἵνα τελειώσω αὐτά and match it to so that I might finish them.'],
    passage: { reference: 'John 5:30–38', href: john5 },
    status: 'ready',
    notes: [
      {
        title: 'Neuter plural with a singular verb',
        body: 'τὰ ἔργα is neuter plural, the works, yet the verb is singular: μαρτυρεῖ, bears witness. Greek often treats a neuter plural subject this way, and you saw it in John 1 with πάντα ἐγένετο. The reader\'s English can say the works bear witness; the Greek verb stays singular. The relative ἃ ποιῶ describes the works and is not the main verb.',
      },
    ],
    steps: [
      {
        title: 'Nothing on my own',
        body: 'Jesus restates the limit from the previous saying. He judges as he hears, and his judgment is just. The reason is that he seeks not his own will but the will of the one who sent him.',
        lines: [
          { form: 'οὐ δύναμαι ἐγὼ ποιεῖν ἀπ᾽ ἐμαυτοῦ οὐδέν', sound: 'oo DOO-na-mahee e-GO poy-IN ap e-mow-TOO oo-DEN', gloss: 'I can do nothing on my own', note: 'ἀπ᾽ ἐμαυτοῦ is of myself. The reader’s English is on my own.', href: '/lexicon/G4160' },
          { form: 'καθὼς ἀκούω κρίνω', sound: 'ka-THOCE a-KOO-o KREE-no', gloss: 'as I hear, I judge', href: '/lexicon/G2919' },
        ],
      },
      {
        title: 'The works that testify',
        body: 'The testimony Jesus has is greater than John\'s. The Father gave him works to finish, and those very works testify. The relative clause ἃ ποιῶ names the works; the main verb is μαρτυρεῖ.',
        lines: [
          { form: 'ἵνα τελειώσω αὐτά', sound: 'HEE-na te-lee-O-so ow-TA', gloss: 'so that I might finish them', note: 'purpose', href: '/lexicon/G5048' },
          { form: 'αὐτὰ τὰ ἔργα ἃ ποιῶ μαρτυρεῖ περὶ ἐμοῦ', sound: 'ow-TA ta ER-ga HA poy-O mar-too-REE pe-REE e-MOO', gloss: 'the very works that I am doing bear witness about me', note: 'neuter plural subject, singular verb', href: '/lexicon/G3140' },
        ],
      },
      {
        title: 'The Father who sent me',
        body: 'The Father himself has borne witness about me. The line adds what they have not done: they have not heard his voice or seen his form, and his word does not remain in them.',
        lines: [
          { form: 'ὁ πέμψας με πατὴρ ἐκεῖνος μεμαρτύρηκεν περὶ ἐμοῦ', sound: 'ho PEM-psas me pa-TAYR e-KEE-nos me-mar-TOO-ray-ken pe-REE e-MOO', gloss: 'the Father who sent me, he has borne witness about me', href: '/lexicon/G3140' },
          { form: 'τὸν λόγον αὐτοῦ οὐκ ἔχετε ἐν ὑμῖν μένοντα', sound: 'ton LO-gon ow-TOO ook E-khe-te en hoo-MIN ME-non-ta', gloss: 'you do not have his word remaining in you', href: '/lexicon/G3306' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is μαρτυρεῖ singular when the subject τὰ ἔργα is plural?', answer: 'Greek commonly uses a singular verb with a neuter plural subject; the works are treated as a single testimony.' },
      { prompt: 'In αὐτὰ τὰ ἔργα ἃ ποιῶ μαρτυρεῖ, which verb is the main verb?', answer: 'μαρτυρεῖ, bears witness. ποιῶ stands inside the relative clause ἃ ποιῶ.' },
      { prompt: 'What does ἵνα τελειώσω αὐτά express?', answer: 'Purpose: so that I might finish them.' },
    ],
  }
}

function youSearchTheScriptures(): CourseLesson {
  return {
    slug: 'you-search-the-scriptures',
    title: 'You search the Scriptures',
    aim: 'Read ἐραυνᾶτε as a statement, not a command, and follow the argument to Moses.',
    practices: ['Say ἐραυνᾶτε τὰς γραφάς and give the sense: you search the Scriptures.', 'Read μὴ δοκεῖτε ὅτι ἐγὼ κατηγορήσω ὑμῶν and match it to do not think that I will accuse you.'],
    passage: { reference: 'John 5:39–47', href: john5 },
    status: 'ready',
    notes: [
      {
        title: 'ἐραυνᾶτε as a statement',
        body: 'The form ἐραυνᾶτε can look like a command, and in other sentences the same ending is one. Here the reader\'s English is You search the Scriptures — a statement about what they do. The ὅτι clause that follows gives their reason: you think you have life in them. δοκεῖτε sits inside ὅτι and is not the main verb.',
      },
    ],
    steps: [
      {
        title: 'You search',
        body: 'Jesus states what they do and why. They search the Scriptures because they think life is in them. Those same Scriptures testify about him, and yet they will not come.',
        lines: [
          { form: 'ἐραυνᾶτε τὰς γραφάς', sound: 'e-row-NA-te tas gra-FAS', gloss: 'you search the Scriptures', note: 'statement, not a command', href: '/lexicon/G2045' },
          { form: 'ὅτι ὑμεῖς δοκεῖτε', sound: 'HO-tee hoo-MICE do-KEE-te', gloss: 'because you think', note: 'δοκεῖτε is inside ὅτι', href: '/lexicon/G1380' },
          { form: 'ἐκεῖναί εἰσιν αἱ μαρτυροῦσαι περὶ ἐμοῦ', sound: 'e-KEE-nahee ee-SIN hahee mar-too-ROO-sahee pe-REE e-MOO', gloss: 'it is they that bear witness about me', href: '/lexicon/G3140' },
        ],
      },
      {
        title: 'Not receiving',
        body: 'He does not receive glory from people. He knows they do not have the love of God in themselves. He came in his Father\'s name and they did not receive him.',
        lines: [
          { form: 'δόξαν παρὰ ἀνθρώπων οὐ λαμβάνω', sound: 'DOX-an pa-RA an-THRO-pon oo lam-BA-no', gloss: 'I do not receive glory from people', href: '/lexicon/G2983' },
          { form: 'τὴν ἀγάπην τοῦ θεοῦ οὐκ ἔχετε ἐν ἑαυτοῖς', sound: 'tayn a-GA-payn too the-OO ook E-khe-te en he-ow-TOICE', gloss: 'you do not have the love of God in yourselves', href: '/lexicon/G2192' },
        ],
      },
      {
        title: 'Moses accuses',
        body: 'The command μὴ δοκεῖτε warns them not to think he will accuse them. The accuser is Moses, on whom they have set their hope. If they believed Moses, they would believe him, for Moses wrote of him.',
        lines: [
          { form: 'Μὴ δοκεῖτε ὅτι ἐγὼ κατηγορήσω ὑμῶν', sound: 'may do-KEE-te HO-tee e-GO ka-tay-go-RAY-so hoo-MON', gloss: 'do not think that I will accuse you', note: 'command', href: '/lexicon/G2723' },
          { form: 'ἔστιν ὁ κατηγορῶν ὑμῶν Μωϋσῆς', sound: 'ES-tin ho ka-tay-go-RON hoo-MON mo-oo-SACE', gloss: 'there is one who accuses you: Moses', href: '/lexicon/G2723' },
          { form: 'περὶ γὰρ ἐμοῦ ἐκεῖνος ἔγραψεν', sound: 'pe-REE gar e-MOO e-KEE-nos E-graps-en', gloss: 'for he wrote about me', href: '/lexicon/G1125' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is ἐραυνᾶτε in verse 39 a command or a statement? How do you know?', answer: 'A statement — the reader\'s English is You search the Scriptures, describing what they do.' },
      { prompt: 'In ἐραυνᾶτε ... ὅτι ὑμεῖς δοκεῖτε, is δοκεῖτε the main verb of the sentence?', answer: 'No — it stands inside the ὅτι clause; the main verb is ἐραυνᾶτε.' },
      { prompt: 'How does μὴ δοκεῖτε differ from δοκεῖτε in verse 39?', answer: 'μὴ δοκεῖτε is a command: do not think. The earlier δοκεῖτε is inside ὅτι and is a statement: you think.' },
    ],
  }
}

function fiveBarleyLoaves(): CourseLesson {
  return {
    slug: 'five-barley-loaves',
    title: 'Five barley loaves',
    aim: 'Read the feeding of the five thousand and see that εὐχαριστήσας is a participle while διέδωκεν carries the sentence.',
    practices: ['Find the main verb in verse 11 and say what the participle does there.', 'Trace who speaks in verses 5–9 and what each one asks.'],
    passage: { reference: 'John 6:1–15', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'A participle before the main verb',
        body: 'In ἔλαβεν οὖν τοὺς ἄρτους ὁ Ἰησοῦς καὶ εὐχαριστήσας διέδωκεν, the aorist participle εὐχαριστήσας means when he had given thanks. It sets the time and does not finish the sentence. The main verb is διέδωκεν, he distributed.',
      },
    ],
    steps: [
      {
        title: 'The crowd and the mountain',
        body: 'Jesus crosses the sea and a large crowd follows because they saw his signs on the sick. He goes up the mountain and sits with his disciples. John notes that Passover is near, so the reader should feel the feast in the background.',
        lines: [
          { form: 'ἀπῆλθεν ὁ Ἰησοῦς πέραν', sound: 'a-PAYL-then ho ee-ay-SOOS PE-ran', gloss: 'Jesus went away to the other side', href: '/lexicon/G565' },
          { form: 'ἠκολούθει δὲ αὐτῷ ὄχλος πολύς', sound: 'ay-ko-LOO-thee de ow-TO O-khlos po-LOOS', gloss: 'and a large crowd was following him', href: '/lexicon/G190' },
          { form: 'ἀνῆλθεν δὲ εἰς τὸ ὄρος Ἰησοῦς', sound: 'a-NAYL-then de ice to O-ros ee-ay-SOOS', gloss: 'Jesus went up on the mountain', href: '/lexicon/G424' },
        ],
      },
      {
        title: 'Philip and Andrew answer',
        body: 'Jesus asks Philip where bread may be bought, and John says this was to test him. Philip counts denarii and finds the sum too small. Andrew brings a boy with five barley loaves and two fish, then asks what these are for so many.',
        lines: [
          { form: 'πόθεν ἀγοράσωμεν ἄρτους', sound: 'PO-then a-go-RA-so-men AR-tooce', gloss: 'where are we to buy bread', href: '/lexicon/G59' },
          { form: 'ἔστιν παιδάριον ὧδε', sound: 'ES-tin pahee-DA-ree-on HO-de', gloss: 'there is a boy here', href: '/lexicon/G5602' },
          { form: 'πέντε ἄρτους κριθίνους καὶ δύο ὀψάρια', sound: 'PEN-te AR-tooce kree-THEE-nooce kahee DOO-o ops-A-ree-a', gloss: 'five barley loaves and two fish', href: '/lexicon/G3795' },
        ],
      },
      {
        title: 'He took, gave thanks, distributed',
        body: 'Jesus has the people sit down, and about five thousand men recline on the grass. Then he takes the loaves. The participle εὐχαριστήσας comes first, when he had given thanks, and the main verb διέδωκεν follows, he distributed. The fish are given in the same way, as much as they wanted.',
        lines: [
          { form: 'ἔλαβεν οὖν τοὺς ἄρτους ὁ Ἰησοῦς', sound: 'E-la-ben oon tooce AR-tooce ho ee-ay-SOOS', gloss: 'Jesus then took the loaves', href: '/lexicon/G2983' },
          { form: 'καὶ εὐχαριστήσας διέδωκεν', sound: 'kahee yoo-kha-ree-STAY-sas dee-E-do-ken', gloss: 'and when he had given thanks, he distributed them', note: 'εὐχαριστήσας is a participle; διέδωκεν is the main verb', href: '/lexicon/G2168' },
          { form: 'ὁμοίως καὶ ἐκ τῶν ὀψαρίων', sound: 'ho-MOY-oce kahee ek ton ops-a-REE-on', gloss: 'so also the fish', href: '/lexicon/G3795' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 11, which word is the main verb of the sentence, and what does it mean?', answer: 'διέδωκεν, he distributed.' },
      { prompt: 'What does the participle εὐχαριστήσας add to the sentence?', answer: 'It gives the preceding action, when he had given thanks; it is not the main verb.' },
      { prompt: 'How many barley loaves and fish does the boy have?', answer: 'Five barley loaves and two fish.' },
    ],
  }
}

function doNotBeAfraid(): CourseLesson {
  return {
    slug: 'do-not-be-afraid',
    title: 'It is I; do not be afraid',
    aim: 'Read the storm scene and learn to take ἐπί with the genitive as on the surface of the sea.',
    practices: ['Say aloud each phrase with ἐπὶ τῆς θαλάσσης and give its sense.', 'List the commands in verse 20 and the word that marks the prohibition.'],
    passage: { reference: 'John 6:16–21', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'ἐπί with the genitive',
        body: 'ἐπὶ τῆς θαλάσσης takes the genitive: on the sea, on the surface. θαλάσσης is genitive. In verse 16, ἐπὶ τὴν θάλασσαν is accusative: down to the sea, motion toward it. The cases are not the same. θεωροῦσιν is present. The story’s English is they saw. μὴ φοβεῖσθε is do not be afraid.',
      },
    ],
    steps: [
      {
        title: 'Down to the sea',
        body: 'Evening comes and the disciples go down to the sea. They get into a boat and start across toward Capernaum. It is already dark, and Jesus has not yet come to them.',
        lines: [
          { form: 'κατέβησαν οἱ μαθηταὶ αὐτοῦ ἐπὶ τὴν θάλασσαν', sound: 'ka-TE-bay-san hoy ma-thay-TAHEE ow-TOO e-PEE tayn THA-las-san', gloss: 'his disciples went down to the sea', href: '/lexicon/G2597' },
          { form: 'καὶ ἐμβάντες εἰς πλοῖον ἤρχοντο πέραν', sound: 'kahee em-BAN-tes ice PLOY-on AYR-khon-to PE-ran', gloss: 'got into a boat and started across', href: '/lexicon/G2064' },
          { form: 'σκοτία ἤδη ἐγεγόνει', sound: 'sko-TEE-a AY-day e-ghe-GO-nee', gloss: 'it was now dark', href: '/lexicon/G1096' },
        ],
      },
      {
        title: 'Walking on the sea',
        body: 'A strong wind blows and the sea becomes rough. After rowing about three or four miles, they see Jesus walking on the sea and coming near the boat. The phrase ἐπὶ τῆς θαλάσσης has the genitive, so it means on the surface of the sea.',
        lines: [
          { form: 'θεωροῦσιν τὸν Ἰησοῦν περιπατοῦντα ἐπὶ τῆς θαλάσσης', sound: 'the-o-ROO-sin ton ee-ay-SOON pe-ree-pa-TOON-ta e-PEE tays tha-LAS-sace', gloss: 'they saw Jesus walking on the sea', note: 'θεωροῦσιν is present. The story’s English is they saw. ἐπὶ τῆς θαλάσσης is genitive: on the sea.', href: '/lexicon/G1909' },
          { form: 'καὶ ἐγγὺς τοῦ πλοίου γινόμενον', sound: 'kahee eng-GOOS too PLOY-oo ghee-NO-me-non', gloss: 'and coming near the boat', href: '/lexicon/G1096' },
          { form: 'καὶ ἐφοβήθησαν', sound: 'kahee e-fo-BAY-thay-san', gloss: 'and they were frightened', href: '/lexicon/G5399' },
        ],
      },
      {
        title: 'It is I',
        body: 'Jesus speaks at once. ἐγώ εἰμι means It is I, and μὴ φοβεῖσθε is the command do not be afraid, marked by μή. They are glad to take him into the boat, and at once the boat is at the land.',
        lines: [
          { form: 'ἐγώ εἰμι μὴ φοβεῖσθε', sound: 'e-GO ee-MEE may fo-BIS-the', gloss: 'It is I; do not be afraid', note: 'μή with a command: do not', href: '/lexicon/G5399' },
          { form: 'ἤθελον οὖν λαβεῖν αὐτὸν εἰς τὸ πλοῖον', sound: 'AY-the-lon oon la-BIN ow-TON ice to PLOY-on', gloss: 'then they were glad to take him into the boat', href: '/lexicon/G2983' },
          { form: 'εὐθέως ἐγένετο τὸ πλοῖον ἐπὶ τῆς γῆς', sound: 'yoo-THE-oce e-GHE-ne-to to PLOY-on e-PEE tays GHAYS', gloss: 'immediately the boat was at the land', href: '/lexicon/G1096' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is θαλάσσης in ἐπὶ τῆς θαλάσσης, and what does the phrase mean?', answer: 'Genitive; on the sea, on the surface of the sea.' },
      { prompt: 'What does ἐγώ εἰμι mean here, and what follows it?', answer: 'It is I; then μὴ φοβεῖσθε, do not be afraid.' },
      { prompt: 'What case is θάλασσαν in ἐπὶ τὴν θάλασσαν, and what is the reader’s English?', answer: 'Accusative. Down to the sea. That is motion toward it, not on the surface.' },
    ],
  }
}

function theWorkOfGod(): CourseLesson {
  return {
    slug: 'the-work-of-god',
    title: 'This is the work of God',
    aim: 'Read the dialogue at Capernaum and see an ἵνα clause that states content after ἐστιν.',
    practices: ['Underline ἐστιν in verse 29 and bracket the ἵνα clause that follows.', 'Restate the crowd’s question in verse 28 in your own words.'],
    passage: { reference: 'John 6:22–29', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'ἵνα after ἐστιν: content, not purpose',
        body: 'In τοῦτό ἐστιν τὸ ἔργον τοῦ θεοῦ ἵνα πιστεύητε εἰς ὃν ἀπέστειλεν ἐκεῖνος, the ἵνα clause tells what the work is: that you believe in the one he sent. It is not a purpose. The main verb is ἐστιν, and πιστεύητε sits inside the clause.',
      },
    ],
    steps: [
      {
        title: 'The crowd looks for Jesus',
        body: 'The next day the crowd sees that only one boat was there and that Jesus had not gone with his disciples. Other boats come from Tiberias to the place where they ate the bread. When the crowd finds no Jesus, they get into the boats and go to Capernaum seeking him.',
        lines: [
          { form: 'ὁ ὄχλος ὁ ἑστηκὼς πέραν τῆς θαλάσσης', sound: 'ho O-khlos ho he-stay-KOCE PE-ran tays tha-LAS-sace', gloss: 'the crowd that remained on the other side of the sea', href: '/lexicon/G2476' },
          { form: 'ἄλλα ἦλθεν πλοιάρια ἐκ Τιβεριάδος', sound: 'AL-la AYL-then ploy-A-ree-a ek tee-be-ree-A-dos', gloss: 'other boats from Tiberias came', href: '/lexicon/G2064' },
          { form: 'ἦλθον εἰς Καφαρναοὺμ ζητοῦντες τὸν Ἰησοῦν', sound: 'AYL-thon ice ka-far-na-OOM dzay-TOON-tes ton ee-ay-SOON', gloss: 'they went to Capernaum, seeking Jesus', href: '/lexicon/G2212' },
        ],
      },
      {
        title: 'Food that perishes',
        body: 'They find him across the sea and ask when he came. Jesus says they seek him not because they saw signs but because they ate the loaves and were filled. He tells them to work not for the food that perishes but for the food that endures to eternal life.',
        lines: [
          { form: 'ζητεῖτέ με οὐχ ὅτι εἴδετε σημεῖα', sound: 'dzay-TEE-te me ookh HO-tee EE-de-te say-MEE-a', gloss: 'you are seeking me, not because you saw signs', href: '/lexicon/G1492' },
          { form: 'ἐργάζεσθε μὴ τὴν βρῶσιν τὴν ἀπολλυμένην', sound: 'er-GA-dzes-the may tayn BRO-sin tayn a-pol-loo-ME-nayn', gloss: 'do not work for the food that perishes', href: '/lexicon/G622' },
          { form: 'ἀλλὰ τὴν βρῶσιν τὴν μένουσαν εἰς ζωὴν αἰώνιον', sound: 'al-LA tayn BRO-sin tayn ME-noo-san ice dzo-AYN ahee-O-nee-on', gloss: 'but for the food that endures to eternal life', href: '/lexicon/G3306' },
        ],
      },
      {
        title: 'What is the work of God?',
        body: 'They ask what they must do to be doing the works of God. Jesus answers with a sentence built on ἐστιν. The ἵνα clause after it names the work: that you believe in the one he sent. It tells content, not purpose.',
        lines: [
          { form: 'τί ποιῶμεν ἵνα ἐργαζώμεθα τὰ ἔργα τοῦ θεοῦ', sound: 'tee poy-O-men HEE-na er-ga-DZO-me-tha ta ER-ga too the-OO', gloss: 'what must we do, to be doing the works of God', href: '/lexicon/G2038' },
          { form: 'τοῦτό ἐστιν τὸ ἔργον τοῦ θεοῦ', sound: 'TOO-to ES-tin to ER-gon too the-OO', gloss: 'this is the work of God', note: 'ἐστιν is the main verb', href: '/lexicon/G2316' },
          { form: 'ἵνα πιστεύητε εἰς ὃν ἀπέστειλεν ἐκεῖνος', sound: 'HEE-na pee-STYOO-ay-te ice HON a-PE-stee-len e-KEE-nos', gloss: 'that you believe in him whom he has sent', note: 'content of the work, not purpose', href: '/lexicon/G649' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb in verse 29, and what is the ἵνα clause doing?', answer: 'ἐστιν; the ἵνα clause tells what the work is, that you believe in the one he sent.' },
      { prompt: 'Why does Jesus say the crowd is seeking him?', answer: 'Not because they saw signs.' },
      { prompt: 'What food does Jesus tell them to work for?', answer: 'The food that endures to eternal life, which the Son of Man will give.' },
    ],
  }
}

function iAmTheBread(): CourseLesson {
  return {
    slug: 'i-am-the-bread',
    title: 'I am the bread of life',
    aim: 'Read the bread of life saying and notice the article on ὁ ἄρτος and the genitive τῆς ζωῆς.',
    practices: ['Copy the I am line and mark the article and the genitive noun.', 'Match each request of the crowd with Jesus’ answer.'],
    passage: { reference: 'John 6:30–35', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'The article on the predicate',
        body: 'In ἐγώ εἰμι ὁ ἄρτος τῆς ζωῆς the predicate noun ἄρτος has the article ὁ. It identifies what he is: the bread. The genitive τῆς ζωῆς adds of life. The line is not a bare description but an identification.',
      },
    ],
    steps: [
      {
        title: 'Show us a sign',
        body: 'The crowd asks for a sign so that they may see and believe. They recall that the fathers ate the manna in the wilderness. Jesus answers that it was not Moses but his Father who gives the true bread from heaven.',
        lines: [
          { form: 'τί οὖν ποιεῖς σὺ σημεῖον', sound: 'tee oon poy-ICE soo say-MEE-on', gloss: 'then what sign do you do', href: '/lexicon/G4160' },
          { form: 'οἱ πατέρες ἡμῶν τὸ μάννα ἔφαγον ἐν τῇ ἐρήμῳ', sound: 'hoy pa-TE-res hay-MON to MAN-na E-fa-gon en tay e-RAY-mo', gloss: 'our fathers ate the manna in the wilderness', href: '/lexicon/G5315' },
          { form: 'ὁ πατήρ μου δίδωσιν ὑμῖν τὸν ἄρτον ἐκ τοῦ οὐρανοῦ τὸν ἀληθινόν', sound: 'ho pa-TAYR moo DEE-do-sin hoo-MIN ton AR-ton ek too oo-ra-NOO ton a-lay-thee-NON', gloss: 'my Father gives you the true bread from heaven', href: '/lexicon/G1325' },
        ],
      },
      {
        title: 'Give us this bread',
        body: 'Jesus says the bread of God is the one who comes down from heaven and gives life to the world. The crowd answers at once: Sir, give us this bread always. They still think of bread they can hold.',
        lines: [
          { form: 'κύριε πάντοτε δὸς ἡμῖν τὸν ἄρτον τοῦτον', sound: 'KOO-ree-e PAN-to-te DOS hay-MIN ton AR-ton TOO-ton', gloss: 'Sir, give us this bread always', href: '/lexicon/G1325' },
        ],
      },
      {
        title: 'I am the bread of life',
        body: 'Jesus answers with the I am line. ὁ ἄρτος carries the article and tells what he is; τῆς ζωῆς is genitive, of life. Then he adds that the one who comes will not hunger, a strong negation with οὐ μή.',
        lines: [
          { form: 'ἐγώ εἰμι ὁ ἄρτος τῆς ζωῆς', sound: 'e-GO ee-MEE ho AR-tos tays dzo-ACE', gloss: 'I am the bread of life', note: 'article on ὁ ἄρτος; τῆς ζωῆς is genitive', href: '/lexicon/G740' },
          { form: 'ὁ ἐρχόμενος πρὸς ἐμὲ οὐ μὴ πεινάσῃ', sound: 'ho er-KHO-me-nos pros e-ME oo may pee-NA-say', gloss: 'whoever comes to me shall not hunger', note: 'οὐ μή: a strong not', href: '/lexicon/G3983' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the article on ὁ ἄρτος in verse 35 do?', answer: 'It identifies what he is: the bread; the line is an identification, not a bare description.' },
      { prompt: 'What case is τῆς ζωῆς, and how do you render it?', answer: 'Genitive; of life.' },
      { prompt: 'What does the crowd ask for in verse 34?', answer: 'Sir, give us this bread always.' },
    ],
  }
}

function loseNothing(): CourseLesson {
  return {
    slug: 'lose-nothing',
    title: 'That I should lose nothing',
    aim: 'Read the saying about the Father’s will and see an ἵνα clause that states what the will is.',
    practices: ['Find ἐστιν in verse 39 and say what the ἵνα clause does after it.', 'Name the relative clause in verse 39 and say why it is not the main verb.'],
    passage: { reference: 'John 6:36–40', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'The will stated by ἵνα',
        body: 'In τοῦτο δέ ἐστιν τὸ θέλημα τοῦ πέμψαντός με ἵνα πᾶν ὃ δέδωκέν μοι μὴ ἀπολέσω, the ἵνα clause tells what the will is: that I should lose nothing. It is not a purpose. ἐστιν is the main verb; ἀπολέσω is inside ἵνα, and ὃ δέδωκεν is a relative clause.',
      },
    ],
    steps: [
      {
        title: 'All that the Father gives',
        body: 'Jesus says the crowd has seen him and still does not believe. Then he speaks of all that the Father gives him: it will come to him, and the one who comes he will never cast out. The strong negation οὐ μή appears again.',
        lines: [
          { form: 'πᾶν ὃ δίδωσίν μοι ὁ πατὴρ πρὸς ἐμὲ ἥξει', sound: 'PAN ho DEE-do-sin moy ho pa-TAYR pros e-ME HAYX-ee', gloss: 'all that the Father gives me will come to me', href: '/lexicon/G2240' },
          { form: 'τὸν ἐρχόμενον πρὸς ἐμὲ οὐ μὴ ἐκβάλω ἔξω', sound: 'ton er-KHO-me-non pros e-ME oo may ek-BA-lo EX-o', gloss: 'whoever comes to me I will never cast out', href: '/lexicon/G1854' },
        ],
      },
      {
        title: 'Not my own will',
        body: 'He explains that he has come down from heaven not to do his own will but the will of the one who sent him. Here ἵνα is negated and then corrected: not to do my will, but the will of him who sent me.',
        lines: [
          { form: 'καταβέβηκα ἀπὸ τοῦ οὐρανοῦ', sound: 'ka-ta-BE-bay-ka a-PO too oo-ra-NOO', gloss: 'I have come down from heaven', href: '/lexicon/G2597' },
          { form: 'οὐχ ἵνα ποιῶ τὸ θέλημα τὸ ἐμὸν', sound: 'ookh HEE-na poy-O to THE-lay-ma to e-MON', gloss: 'not to do my own will', note: 'This ἵνα is purpose: not in order to do my own will. The next ἵνα tells what the will is.', href: '/lexicon/G4160' },
          { form: 'ἀλλὰ τὸ θέλημα τοῦ πέμψαντός με', sound: 'al-LA to THE-lay-ma too PEM-psan-tos me', gloss: 'but the will of him who sent me', href: '/lexicon/G3992' },
        ],
      },
      {
        title: 'This is the will',
        body: 'Now the sentence is built on ἐστιν. The ἵνα clause after it states the content of the will: that I should lose nothing of all that he has given me, but raise it up on the last day. The relative clause ὃ δέδωκέν μοι describes the gift; it is not the main verb.',
        lines: [
          { form: 'τοῦτο δέ ἐστιν τὸ θέλημα τοῦ πέμψαντός με', sound: 'TOO-to de ES-tin to THE-lay-ma too PEM-psan-tos me', gloss: 'and this is the will of him who sent me', note: 'ἐστιν is the main verb', href: '/lexicon/G3992' },
          { form: 'ἵνα πᾶν ὃ δέδωκέν μοι μὴ ἀπολέσω ἐξ αὐτοῦ', sound: 'HEE-na PAN ho DE-do-ken moy may a-po-LE-so ex ow-TOO', gloss: 'that I should lose nothing of all that he has given me', note: 'content of the will; ὃ δέδωκεν is a relative clause', href: '/lexicon/G3739' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 39, what is the main verb, and what does the ἵνα clause do?', answer: 'ἐστιν; the ἵνα clause states what the will is, that I should lose nothing.' },
      { prompt: 'Why is ἀπολέσω not the main verb?', answer: 'It stands inside the ἵνα clause.' },
      { prompt: 'What does the relative clause ὃ δέδωκέν μοι describe?', answer: 'All that the Father has given him.' },
    ],
  }
}

function theBreadFromHeaven(): CourseLesson {
  return {
    slug: 'the-bread-from-heaven',
    title: 'The bread that came down',
    aim: 'Read the grumbling in the synagogue and see an aorist participle with the article describing the bread.',
    practices: ['Find ὁ καταβάς in verses 41 and 51 and say what it describes.', 'Say which verb is the main verb in the I am lines.'],
    passage: { reference: 'John 6:41–51', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'The articular aorist participle',
        body: 'In ἐγώ εἰμι ὁ ἄρτος ὁ καταβὰς ἐκ τοῦ οὐρανοῦ the participle καταβάς has the article ὁ and means the one who came down. It describes the bread; it is not a new main verb. The main verb is εἰμί. The same phrase returns in verse 51 with ὁ ἄρτος ὁ ζῶν.',
      },
    ],
    steps: [
      {
        title: 'The Jews grumble',
        body: 'The Jews grumble because he said, I am the bread that came down from heaven. They know his father and mother, so they ask how he can say this. The participle ὁ καταβάς describes the bread; εἰμί is the main verb.',
        lines: [
          { form: 'ἐγώ εἰμι ὁ ἄρτος ὁ καταβὰς ἐκ τοῦ οὐρανοῦ', sound: 'e-GO ee-MEE ho AR-tos ho ka-ta-BAS ek too oo-ra-NOO', gloss: 'I am the bread that came down from heaven', note: 'ὁ καταβάς describes the bread; εἰμί is the main verb', href: '/lexicon/G2597' },
          { form: 'οὐχ οὗτός ἐστιν Ἰησοῦς ὁ υἱὸς Ἰωσήφ', sound: 'ookh HOO-tos ES-tin ee-ay-SOOS ho hwee-OS ee-o-SAYF', gloss: 'Is not this Jesus, the son of Joseph?', href: '/lexicon/G2501' },
        ],
      },
      {
        title: 'Drawn by the Father',
        body: 'Jesus tells them to stop grumbling. No one can come to him unless the Father who sent him draws him. He cites the Prophets: they will all be taught by God. Everyone who has heard and learned from the Father comes to him.',
        lines: [
          { form: 'μὴ γογγύζετε μετ᾽ ἀλλήλων', sound: 'may gong-GOO-dze-te met al-LAY-lon', gloss: 'do not grumble among yourselves', href: '/lexicon/G1111' },
          { form: 'οὐδεὶς δύναται ἐλθεῖν πρός με ἐὰν μὴ ὁ πατὴρ ὁ πέμψας με ἑλκύσῃ αὐτόν', sound: 'oo-DICE DOO-na-tahee el-THIN pros me e-AN may ho pa-TAYR ho PEM-psas me hel-KOO-say ow-TON', gloss: 'no one can come to me unless the Father who sent me draws him', href: '/lexicon/G1670' },
          { form: 'πᾶς ὁ ἀκούσας παρὰ τοῦ πατρὸς καὶ μαθὼν ἔρχεται πρὸς ἐμέ', sound: 'PAS ho a-KOO-sas pa-RA too pa-TROS kahee ma-THON ER-khe-tahee pros e-ME', gloss: 'everyone who has heard and learned from the Father comes to me', href: '/lexicon/G2064' },
        ],
      },
      {
        title: 'The living bread',
        body: 'Jesus repeats the I am line and compares it with the manna: the fathers ate and died. Then he names himself the living bread that came down from heaven. The articular participle ὁ καταβάς returns, still describing, while εἰμί remains the main verb.',
        lines: [
          { form: 'ἐγώ εἰμι ὁ ἄρτος τῆς ζωῆς', sound: 'e-GO ee-MEE ho AR-tos tays dzo-ACE', gloss: 'I am the bread of life', href: '/lexicon/G2222' },
          { form: 'οἱ πατέρες ὑμῶν ἔφαγον ἐν τῇ ἐρήμῳ τὸ μάννα καὶ ἀπέθανον', sound: 'hoy pa-TE-res hoo-MON E-fa-gon en tay e-RAY-mo to MAN-na kahee a-PE-tha-non', gloss: 'your fathers ate the manna in the wilderness, and they died', href: '/lexicon/G599' },
          { form: 'Ἐγώ εἰμι ὁ ἄρτος ὁ ζῶν ὁ ἐκ τοῦ οὐρανοῦ καταβάς', sound: 'e-GO ee-MEE ho AR-tos ho DZON ho ek too oo-ra-NOO ka-ta-BAS', gloss: 'I am the living bread that came down from heaven', note: 'ὁ καταβάς describes the bread', href: '/lexicon/G2597' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ὁ καταβάς mean, and what is the main verb of the line?', answer: 'The one who came down; the main verb is εἰμί (I am).' },
      { prompt: 'Why do the Jews grumble in verse 41?', answer: 'Because he said, I am the bread that came down from heaven.' },
      { prompt: 'According to verse 44, who can come to Jesus?', answer: 'The one whom the Father who sent him draws.' },
    ],
  }
}

function whoeverFeeds(): CourseLesson {
  return {
    slug: 'whoever-feeds',
    title: 'Whoever feeds on my flesh',
    aim: 'Read the synagogue teaching and see articular present participles naming the person while ἔχει is the main verb.',
    practices: ['Find ἔχει in verse 54 and say what the participles before it do.', 'Compare the two occurrences of ὁ τρώγων in verses 54 and 56.'],
    passage: { reference: 'John 6:52–59', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'Articular present participles as subject',
        body: 'In ὁ τρώγων μου τὴν σάρκα καὶ πίνων μου τὸ αἷμα ἔχει ζωὴν αἰώνιον, the participles ὁ τρώγων and πίνων name the person: whoever feeds and drinks. The main verb is ἔχει, has. The participles describe the subject; they do not carry the sentence.',
      },
    ],
    steps: [
      {
        title: 'The Jews dispute',
        body: 'The Jews argue among themselves and ask how this man can give his flesh to eat. Jesus answers with a solemn double amen. Unless you eat the flesh of the Son of Man and drink his blood, he says, you have no life in you.',
        lines: [
          { form: 'πῶς δύναται οὗτος ἡμῖν δοῦναι τὴν σάρκα αὐτοῦ φαγεῖν', sound: 'POS DOO-na-tahee HOO-tos hay-MIN DOO-nahee tayn SAR-ka ow-TOO fa-GHIN', gloss: 'how can this man give us his flesh to eat', href: '/lexicon/G5315' },
          { form: 'ἐὰν μὴ φάγητε τὴν σάρκα τοῦ υἱοῦ τοῦ ἀνθρώπου καὶ πίητε αὐτοῦ τὸ αἷμα', sound: 'e-AN may FA-ghay-te tayn SAR-ka too hwee-OO too an-THRO-poo kahee PEE-ay-te ow-TOO to HAHEE-ma', gloss: 'unless you eat the flesh of the Son of Man and drink his blood', href: '/lexicon/G4095' },
          { form: 'οὐκ ἔχετε ζωὴν ἐν ἑαυτοῖς', sound: 'ook E-khe-te dzo-AYN en he-ow-TOICE', gloss: 'you have no life in you', href: '/lexicon/G2192' },
        ],
      },
      {
        title: 'Whoever feeds has eternal life',
        body: 'Now the subject is the articular participle. ὁ τρώγων and πίνων name the person, whoever feeds and drinks. The main verb is ἔχει, has eternal life. The promise of raising him up on the last day follows.',
        lines: [
          { form: 'ὁ τρώγων μου τὴν σάρκα καὶ πίνων μου τὸ αἷμα', sound: 'ho TRO-gon moo tayn SAR-ka kahee PEE-non moo to HAHEE-ma', gloss: 'whoever feeds on my flesh and drinks my blood', note: 'articular participles name the person', href: '/lexicon/G4095' },
          { form: 'ἔχει ζωὴν αἰώνιον', sound: 'E-khee dzo-AYN ahee-O-nee-on', gloss: 'has eternal life', note: 'ἔχει is the main verb', href: '/lexicon/G2192' },
          { form: 'κἀγὼ ἀναστήσω αὐτὸν τῇ ἐσχάτῃ ἡμέρᾳ', sound: 'ka-GO a-na-STAY-so ow-TON tay es-KHA-tay hay-ME-ra', gloss: 'and I will raise him up on the last day', href: '/lexicon/G450' },
        ],
      },
      {
        title: 'He abides in me',
        body: 'Jesus adds that his flesh is true food and his blood true drink. The same articular participle returns: the one who feeds and drinks abides in him, and he in that person. The living Father sent him, and so the one who feeds on him will live.',
        lines: [
          { form: 'ἡ γὰρ σάρξ μου ἀληθής ἐστιν βρῶσις', sound: 'hay gar SARX moo a-lay-THACE ES-tin BRO-sis', gloss: 'for my flesh is true food', href: '/lexicon/G1035' },
          { form: 'ὁ τρώγων μου τὴν σάρκα καὶ πίνων μου τὸ αἷμα ἐν ἐμοὶ μένει', sound: 'ho TRO-gon moo tayn SAR-ka kahee PEE-non moo to HAHEE-ma en e-MOY ME-nee', gloss: 'whoever feeds on my flesh and drinks my blood abides in me', href: '/lexicon/G3306' },
          { form: 'ὁ τρώγων τοῦτον τὸν ἄρτον ζήσει εἰς τὸν αἰῶνα', sound: 'ho TRO-gon TOO-ton ton AR-ton DZAY-see ice ton ahee-O-na', gloss: 'whoever feeds on this bread will live forever', href: '/lexicon/G2198' },
        ],
      },
    ],
    checks: [
      { prompt: 'In verse 54, what is the main verb, and what do the participles do?', answer: 'ἔχει, has; the participles ὁ τρώγων and πίνων name the person, whoever feeds and drinks.' },
      { prompt: 'What does ὁ τρώγων mean?', answer: 'The one who feeds, whoever feeds.' },
      { prompt: 'What is the reader’s English of ἡ σάρξ μου ἀληθής ἐστιν βρῶσις?', answer: 'For my flesh is true food.' },
    ],
  }
}

function toWhomShallWeGo(): CourseLesson {
  return {
    slug: 'to-whom-shall-we-go',
    title: 'To whom shall we go?',
    aim: 'Read the departure of the many disciples and Peter’s confession, noticing the future ἀπελευσόμεθα.',
    practices: ['Find ἀπελευσόμεθα in verse 68 and give its tense and sense.', 'Say what Peter adds after the question about going away.'],
    passage: { reference: 'John 6:60–71', href: john6 },
    status: 'ready',
    notes: [
      {
        title: 'The future ἀπελευσόμεθα',
        body: 'In κύριε πρὸς τίνα ἀπελευσόμεθα the verb ἀπελευσόμεθα is future, shall we go away. Peter asks where else they could go. He then gives the reason: ῥήματα ζωῆς αἰωνίου ἔχεις, you have the words of eternal life.',
      },
    ],
    steps: [
      {
        title: 'A hard saying',
        body: 'Many of his disciples call the saying hard and ask who can listen to it. Jesus knows in himself that they are grumbling. He says the Spirit gives life and the flesh is no help; his words are spirit and life.',
        lines: [
          { form: 'σκληρός ἐστιν ὁ λόγος οὗτος', sound: 'sklay-ROS ES-tin ho LO-gos HOO-tos', gloss: 'this is a hard saying', href: '/lexicon/G3778' },
          { form: 'τὸ πνεῦμά ἐστιν τὸ ζῳοποιοῦν', sound: 'to PNYOO-ma ES-tin to dzo-o-poy-OON', gloss: 'it is the Spirit who gives life', href: '/lexicon/G2227' },
          { form: 'τὰ ῥήματα ἃ ἐγὼ λελάληκα ὑμῖν πνεῦμά ἐστιν καὶ ζωή ἐστιν', sound: 'ta HRAY-ma-ta HA e-GO le-LA-lay-ka hoo-MIN PNYOO-ma ES-tin kahee dzo-AY ES-tin', gloss: 'the words that I have spoken to you are spirit and life', href: '/lexicon/G2980' },
        ],
      },
      {
        title: 'Many turn back',
        body: 'Jesus says some do not believe, and he knows from the beginning who would betray him. Many disciples then turn back and no longer walk with him. Jesus asks the twelve whether they also want to go away.',
        lines: [
          { form: 'πολλοὶ ἐκ τῶν μαθητῶν αὐτοῦ ἀπῆλθον εἰς τὰ ὀπίσω', sound: 'pol-LOY ek ton ma-thay-TON ow-TOO a-PAYL-thon ice ta o-PEE-so', gloss: 'many of his disciples turned back', href: '/lexicon/G3694' },
          { form: 'μὴ καὶ ὑμεῖς θέλετε ὑπάγειν', sound: 'may kahee hoo-MICE THE-le-te hoo-PA-ghin', gloss: 'do you want to go away as well', href: '/lexicon/G5217' },
        ],
      },
      {
        title: 'To whom shall we go?',
        body: 'Peter answers with the future ἀπελευσόμεθα: Lord, to whom shall we go? He adds that Jesus has the words of eternal life. Then he confesses, we have believed and have come to know that you are the Holy One of God. The ὅτι clause states what they know; it is not the main verb.',
        lines: [
          { form: 'κύριε πρὸς τίνα ἀπελευσόμεθα', sound: 'KOO-ree-e pros TEE-na a-pe-lyoo-SO-me-tha', gloss: 'Lord, to whom shall we go', note: 'ἀπελευσόμεθα is future', href: '/lexicon/G565' },
          { form: 'ῥήματα ζωῆς αἰωνίου ἔχεις', sound: 'HRAY-ma-ta dzo-ACE ahee-o-NEE-oo E-khice', gloss: 'you have the words of eternal life', href: '/lexicon/G2192' },
          { form: 'ἡμεῖς πεπιστεύκαμεν καὶ ἐγνώκαμεν ὅτι σὺ εἶ ὁ ἅγιος τοῦ θεοῦ', sound: 'hay-MICE pe-pee-STYOO-ka-men kahee eg-NO-ka-men HO-tee soo ee ho HA-ghee-os too the-OO', gloss: 'we have believed and have come to know that you are the Holy One of God', href: '/lexicon/G1097' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ἀπελευσόμεθα, and how do you render Peter’s question?', answer: 'Future; Lord, to whom shall we go?' },
      { prompt: 'What reason does Peter give for staying?', answer: 'You have the words of eternal life.' },
      { prompt: 'In verse 69, is the verb inside ὅτι the main verb of the sentence?', answer: 'No; the main verbs are πεπιστεύκαμεν and ἐγνώκαμεν, and the ὅτι clause states what they know.' },
    ],
  }
}

function myTimeHasNotCome(): CourseLesson {
  return {
    slug: 'my-time-has-not-come',
    title: 'My time has not yet come',
    aim: 'Read John 7:1–9 and see how the perfect πεπλήρωται states a completion that still stands in the reason clause.',
    practices: ['Find the main verb of Jesus\' refusal in verse 8 and the verb of the ὅτι clause.', 'Say aloud the command ἀνάβητε and note who is told to go up.'],
    passage: { reference: 'John 7:1–9', href: john7 },
    status: 'ready',
    notes: [
      {
        title: 'Perfect πεπλήρωται',
        body: 'πεπλήρωται is perfect: the fulfilling is done and its result stands. So ὁ ἐμὸς καιρὸς οὔπω πεπλήρωται reads my time has not yet fully come. It is the verb of the ὅτι clause, giving the reason; the main verb of the sentence is ἀναβαίνω, I am not going up.',
      },
    ],
    steps: [
      {
        title: 'The reason he stays away',
        body: 'Jesus walks about in Galilee, not in Judea. The γάρ clause gives the reason: the Jews were seeking to kill him. Notice περιεπάτει, a past ongoing action, and ἤθελεν with περιπατεῖν, he was not willing to walk about there.',
        lines: [
          { form: 'περιεπάτει ὁ Ἰησοῦς', sound: 'pe-ree-e-PA-tee ho ee-ay-SOOS', gloss: 'Jesus was walking about', note: 'imperfect, ongoing past', href: '/lexicon/G4043' },
          { form: 'ἐζήτουν αὐτὸν οἱ Ἰουδαῖοι ἀποκτεῖναι', sound: 'e-DZAY-toon ow-TON hoy ee-oo-DAHEE-oy a-po-KTEE-nahee', gloss: 'the Jews were seeking to kill him', href: '/lexicon/G615' },
        ],
      },
      {
        title: 'The brothers\' advice',
        body: 'The feast of Booths is near, and the brothers urge him to go to Judea. ἵνα here tells the content of their request: that your disciples may see your works. ὕπαγε is a command, go.',
        lines: [
          { form: 'μετάβηθι ἐντεῦθεν', sound: 'me-TA-bay-thee en-TYOO-then', gloss: 'leave here', note: 'command', href: '/lexicon/G3327' },
          { form: 'ὕπαγε εἰς τὴν Ἰουδαίαν', sound: 'HOO-pa-ghe ice tayn ee-oo-DAHEE-an', gloss: 'go to Judea', href: '/lexicon/G5217' },
          { form: 'ἵνα καὶ οἱ μαθηταί σου θεωρήσουσιν σοῦ τὰ ἔργα', sound: 'HEE-na kahee hoy ma-thay-TAHEE soo the-o-RAY-soo-sin soo ta ER-ga', gloss: 'that your disciples also may see your works', href: '/lexicon/G2334' },
        ],
      },
      {
        title: 'My time has not yet come',
        body: 'Jesus answers with a contrast: your time is always ready, but my time is not. In verse 8 he tells them ὑμεῖς ἀνάβητε, you go up, a command. Then the ὅτι clause gives his reason, and there the perfect πεπλήρωται stands: it has not yet reached its full completion.',
        lines: [
          { form: 'ὁ καιρὸς ὁ ἐμὸς οὔπω πάρεστιν', sound: 'ho kahee-ROS ho e-MOS OO-po PA-re-stin', gloss: 'my time has not yet come', href: '/lexicon/G3918' },
          { form: 'ὑμεῖς ἀνάβητε εἰς τὴν ἑορτήν', sound: 'hoo-MICE a-NA-bay-te ice tayn he-or-TAYN', gloss: 'you go up to the feast', note: 'command', href: '/lexicon/G305' },
          { form: 'ὁ ἐμὸς καιρὸς οὔπω πεπλήρωται', sound: 'ho e-MOS kahee-ROS OO-po pe-PLAY-ro-tahee', gloss: 'my time has not yet fully come', note: 'perfect: completion that stands', href: '/lexicon/G4137' },
        ],
      },
    ],
    checks: [
      { prompt: 'In ὁ ἐμὸς καιρὸς οὔπω πεπλήρωται, what does the perfect tense add to has not yet fully come?', answer: 'It presents the fulfilling as not yet accomplished, and so not yet standing as a completed fact.' },
      { prompt: 'Which verb is the main verb of Jesus\' refusal in verse 8, and which verb belongs to the ὅτι clause?', answer: 'ἀναβαίνω is the main verb, I am not going up; πεπλήρωται is the verb of the ὅτι clause giving the reason.' },
      { prompt: 'What does ἀνάβητε tell the brothers to do?', answer: 'It is a command: you go up, addressed to them.' },
    ],
  }
}

function notPublicly(): CourseLesson {
  return {
    slug: 'not-publicly',
    title: 'Not publicly, but in private',
    aim: 'Read John 7:10–13 and use οὐ ... ἀλλά to set the two halves of the contrast side by side.',
    practices: ['Mark the οὐ and the ἀλλά in verse 10 and name what each half says.', 'Note the dative κρυπτῷ after ἐν and say what it means.'],
    passage: { reference: 'John 7:10–13', href: john7 },
    status: 'ready',
    notes: [
      {
        title: 'οὐ ... ἀλλά',
        body: 'οὐ ... ἀλλά sets one thing aside and puts another in its place: not publicly but in private. φανερῶς means openly, in public. κρυπτῷ is dative after ἐν, in secret. The reader\'s English is not publicly but in private.',
      },
    ],
    steps: [
      {
        title: 'He goes up, but quietly',
        body: 'The brothers go up to the feast, and then Jesus goes too. The οὐ ... ἀλλά pair tells you how: not openly, but as it were in secret. ἀνέβη is aorist, a single act of going up.',
        lines: [
          { form: 'τότε καὶ αὐτὸς ἀνέβη', sound: 'TO-te kahee ow-TOS a-NE-bay', gloss: 'then he also went up', href: '/lexicon/G305' },
          { form: 'οὐ φανερῶς ἀλλ᾽ ὡς ἐν κρυπτῷ', sound: 'oo fa-ne-ROCE all hos en kroop-TO', gloss: 'not publicly but in private', note: 'κρυπτῷ is dative after ἐν', href: '/lexicon/G1722' },
        ],
      },
      {
        title: 'Looking for him',
        body: 'At the feast the Jews keep looking for him and asking where he is. ἐζήτουν and ἔλεγον are imperfects, repeated action. The question ποῦ ἐστιν ἐκεῖνος is short and pointed: where is that man?',
        lines: [
          { form: 'ἐζήτουν αὐτὸν ἐν τῇ ἑορτῇ', sound: 'e-DZAY-toon ow-TON en tay he-or-TAY', gloss: 'they were looking for him at the feast', href: '/lexicon/G2212' },
          { form: 'ποῦ ἐστιν ἐκεῖνος', sound: 'POO ES-tin e-KEE-nos', gloss: 'where is he', href: '/lexicon/G1565' },
        ],
      },
      {
        title: 'Muttering in the crowd',
        body: 'The crowd is divided. Some say he is good; others say no, he leads the people astray. Here again οὐ ... ἀλλά carries the correction: no, but he deceives the crowd. πλανᾷ is present, he leads astray.',
        lines: [
          { form: 'γογγυσμὸς περὶ αὐτοῦ ἦν πολὺς ἐν τοῖς ὄχλοις', sound: 'gong-goos-MOS pe-REE ow-TOO ayn po-LOOS en toice O-khloice', gloss: 'there was much muttering about him among the people', href: '/lexicon/G3793' },
          { form: 'οὔ ἀλλὰ πλανᾷ τὸν ὄχλον', sound: 'oo al-LA pla-NA ton O-khlon', gloss: 'no, he is leading the people astray', note: 'οὐ ... ἀλλά correction', href: '/lexicon/G4105' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the pair οὐ φανερῶς ἀλλ᾽ ὡς ἐν κρυπτῷ tell you about how Jesus went up?', answer: 'Not publicly but in private: he went up, but not in an open, public way.' },
      { prompt: 'What case is κρυπτῷ, and what does the phrase ἐν κρυπτῷ mean?', answer: 'Dative after ἐν; it means in secret, in private.' },
      { prompt: 'In verse 12, what does the οὐ ... ἀλλά contrast say about Jesus?', answer: 'No, but he leads the crowd astray. οὐ ... ἀλλά sets the second claim in place of the first.' },
    ],
  }
}

function ifAnyoneWills(): CourseLesson {
  return {
    slug: 'if-anyone-wills',
    title: 'If anyone’s will is to do',
    aim: 'Read John 7:14–24 and recognize ἐάν with the subjunctive as the open condition, with the future γνώσεται as the result.',
    practices: ['Underline ἐάν and the subjunctive that follows it in verse 17.', 'Find the command μὴ κρίνετε in verse 24 and say what it forbids.'],
    passage: { reference: 'John 7:14–24', href: john7 },
    status: 'ready',
    notes: [
      {
        title: 'ἐάν with the subjunctive',
        body: 'ἐάν takes the subjunctive: ἐάν τις θέλῃ, if anyone wants. θέλῃ is subjunctive and sits inside the condition; it is not a main verb on its own. The result is future: γνώσεται, he will know.',
      },
    ],
    steps: [
      {
        title: 'Teaching in the temple',
        body: 'Midway through the feast Jesus goes up into the temple and teaches. The Jews marvel and ask how this man knows letters without having studied. μεμαθηκώς is a participle, having studied; the question turns on πῶς, how.',
        lines: [
          { form: 'ἀνέβη Ἰησοῦς εἰς τὸ ἱερὸν', sound: 'a-NE-bay ee-ay-SOOS ice to hee-e-RON', gloss: 'Jesus went up into the temple', href: '/lexicon/G305' },
          { form: 'πῶς οὗτος γράμματα οἶδεν', sound: 'POS HOO-tos GRAM-ma-ta OY-den', gloss: 'how does this man know letters', href: '/lexicon/G1492' },
        ],
      },
      {
        title: 'The open condition',
        body: 'Jesus says his teaching is not his own but belongs to the one who sent him. Then comes the condition: ἐάν τις θέλῃ τὸ θέλημα αὐτοῦ ποιεῖν, if anyone wants to do his will. The subjunctive θέλῃ is inside ἐάν; the future γνώσεται gives the outcome, he will know.',
        lines: [
          { form: 'ἡ ἐμὴ διδαχὴ οὐκ ἔστιν ἐμὴ ἀλλὰ τοῦ πέμψαντός με', sound: 'hay e-MAY dee-da-KHAY ook ES-tin e-MAY al-LA too PEM-psan-tos me', gloss: 'my teaching is not mine but his who sent me', href: '/lexicon/G3992' },
          { form: 'ἐάν τις θέλῃ τὸ θέλημα αὐτοῦ ποιεῖν', sound: 'e-AN tis THE-lay to THE-lay-ma ow-TOO poy-IN', gloss: 'if anyone\'s will is to do his will', note: 'θέλῃ is subjunctive after ἐάν', href: '/lexicon/G1437' },
          { form: 'γνώσεται περὶ τῆς διδαχῆς', sound: 'GNO-se-tahee pe-REE tays dee-da-KHACE', gloss: 'he will know about the teaching', note: 'future result', href: '/lexicon/G1097' },
        ],
      },
      {
        title: 'Do not judge by appearance',
        body: 'Jesus points to the one work that made them all marvel, and to Moses giving circumcision. He closes with a command: μὴ κρίνετε κατ᾽ ὄψιν, do not judge by appearance, ἀλλὰ τὴν δικαίαν κρίσιν κρίνετε, but judge with right judgment.',
        lines: [
          { form: 'ἓν ἔργον ἐποίησα καὶ πάντες θαυμάζετε', sound: 'HEN ER-gon e-POY-ay-sa kahee PAN-tes thow-MA-dze-te', gloss: 'I did one work and you all marvel', href: '/lexicon/G2296' },
          { form: 'μὴ κρίνετε κατ᾽ ὄψιν', sound: 'may KREE-ne-te kat OPS-in', gloss: 'do not judge by appearance', note: 'command', href: '/lexicon/G2919' },
          { form: 'τὴν δικαίαν κρίσιν κρίνετε', sound: 'tayn dee-KAHEE-an KREE-sin KREE-ne-te', gloss: 'judge with right judgment', href: '/lexicon/G2919' },
        ],
      },
    ],
    checks: [
      { prompt: 'In ἐάν τις θέλῃ, why is θέλῃ subjunctive rather than a main verb?', answer: 'It stands inside the ἐάν condition, so it states the open condition, not a main assertion.' },
      { prompt: 'What tense is γνώσεται, and what does it express here?', answer: 'Future: he will know, the result of the condition.' },
      { prompt: 'What does μὴ κρίνετε κατ᾽ ὄψιν command?', answer: 'Do not judge by appearance; the positive side follows: judge with right judgment.' },
    ],
  }
}

function whereHeComesFrom(): CourseLesson {
  return {
    slug: 'where-he-comes-from',
    title: 'We know where he comes from',
    aim: 'Read John 7:25–31 and handle πόθεν with its verb as a single question of origin.',
    practices: ['Read τοῦτον οἴδαμεν πόθεν ἐστίν and say which verb is main.', 'Find the ὅτι clause in verse 30 and name its verb.'],
    passage: { reference: 'John 7:25–31', href: john7 },
    status: 'ready',
    notes: [
      {
        title: 'πόθεν, from where',
        body: 'πόθεν asks from where. In τοῦτον οἴδαμεν πόθεν ἐστίν, we know where this man comes from, οἴδαμεν is the main verb and ἐστίν belongs inside the question of origin. It is not a second main verb beside οἴδαμεν.',
      },
    ],
    steps: [
      {
        title: 'Is this the man?',
        body: 'Some from Jerusalem ask whether this is the man they seek to kill. He speaks openly, and no one says anything. The question μήποτε ἀληθῶς ἔγνωσαν οἱ ἄρχοντες ὅτι οὗτός ἐστιν ὁ χριστός hangs on the ὅτι clause: have the rulers really known that this is the Christ?',
        lines: [
          { form: 'οὐχ οὗτός ἐστιν ὃν ζητοῦσιν ἀποκτεῖναι', sound: 'ookh HOO-tos ES-tin HON dzay-TOO-sin a-po-KTEE-nahee', gloss: 'is not this the man whom they seek to kill', href: '/lexicon/G615' },
          { form: 'παρρησίᾳ λαλεῖ', sound: 'par-ray-SEE-a la-LEE', gloss: 'he speaks openly', href: '/lexicon/G2980' },
        ],
      },
      {
        title: 'We know where he is from',
        body: 'The crowd says they know where this man comes from, but when the Christ appears no one will know where he is from. In both halves πόθεν ἐστίν is one question of origin. οἴδαμεν is the main verb; ἐστίν stays inside the question.',
        lines: [
          { form: 'τοῦτον οἴδαμεν πόθεν ἐστίν', sound: 'TOO-ton OY-da-men PO-then es-TIN', gloss: 'we know where this man comes from', note: 'ἐστίν is inside the πόθεν question', href: '/lexicon/G4159' },
          { form: 'οὐδεὶς γινώσκει πόθεν ἐστίν', sound: 'oo-DICE ghee-NO-skee PO-then es-TIN', gloss: 'no one knows where he is from', href: '/lexicon/G1097' },
        ],
      },
      {
        title: 'His hour had not yet come',
        body: 'Jesus cries out in the temple that he has not come of his own accord, and that the one who sent him is true. They seek to arrest him, but no one lays a hand on him, because his hour had not yet come. ἐληλύθει is past perfect, had come; the ὅτι clause gives the reason.',
        lines: [
          { form: 'ἀπ᾽ ἐμαυτοῦ οὐκ ἐλήλυθα', sound: 'ap e-mow-TOO ook e-LAY-loo-tha', gloss: 'I have not come of my own accord', href: '/lexicon/G2064' },
          { form: 'οὐδεὶς ἐπέβαλεν ἐπ᾽ αὐτὸν τὴν χεῖρα', sound: 'oo-DICE e-PE-ba-len ep ow-TON tayn KHEE-ra', gloss: 'no one laid a hand on him', href: '/lexicon/G1911' },
          { form: 'οὔπω ἐληλύθει ἡ ὥρα αὐτοῦ', sound: 'OO-po e-lay-LOO-thee hay HO-ra ow-TOO', gloss: 'his hour had not yet come', note: 'verb of the ὅτι clause', href: '/lexicon/G2064' },
        ],
      },
    ],
    checks: [
      { prompt: 'In τοῦτον οἴδαμεν πόθεν ἐστίν, which verb is main and what does ἐστίν do?', answer: 'οἴδαμεν is main, we know; ἐστίν belongs inside the πόθεν question, where he comes from.' },
      { prompt: 'What does πόθεν mean?', answer: 'From where, asking about origin.' },
      { prompt: 'In verse 30, what is the verb of the ὅτι clause, and what does the clause give?', answer: 'ἐληλύθει, had come; the clause gives the reason no one seized him: his hour had not yet come.' },
    ],
  }
}

function aLittleLonger(): CourseLesson {
  return {
    slug: 'a-little-longer',
    title: 'A little longer',
    aim: 'Read John 7:32–36 and read ὑπάγω as present, I am going, alongside the promise of a little more time.',
    practices: ['Say the two halves of verse 33: the time with them and the going.', 'Find ὅπου εἰμὶ ἐγώ and note which verb is main in that sentence.'],
    passage: { reference: 'John 7:32–36', href: john7 },
    status: 'ready',
    notes: [
      {
        title: 'Present ὑπάγω',
        body: 'ἔτι χρόνον μικρόν, yet a little time: I am with you a little longer, and then I am going to the one who sent me. ὑπάγω is present, I am going. In ὅπου εἰμὶ ἐγώ, where I am, the verb εἰμί sits inside the ὅπου clause and is not the main verb of οὐ δύνασθε ἐλθεῖν.',
      },
    ],
    steps: [
      {
        title: 'Officers sent',
        body: 'The Pharisees hear the muttering and send officers to arrest him. ἵνα πιάσωσιν αὐτόν states the purpose of sending: that they might seize him.',
        lines: [
          { form: 'ἀπέστειλαν οἱ ἀρχιερεῖς καὶ οἱ Φαρισαῖοι ὑπηρέτας', sound: 'a-PE-stee-lan hoy ar-khee-e-RICE kahee hoy fa-ree-SAHEE-oy hoo-pay-RE-tas', gloss: 'the chief priests and the Pharisees sent officers', href: '/lexicon/G649' },
          { form: 'ἵνα πιάσωσιν αὐτόν', sound: 'HEE-na pee-A-so-sin ow-TON', gloss: 'to arrest him', note: 'purpose', href: '/lexicon/G4084' },
        ],
      },
      {
        title: 'A little longer',
        body: 'Jesus says he is with them only a little more time, and then he goes to the one who sent him. ὑπάγω is present: I am going. The participle πέμψαντά, the one who sent me, names his destination.',
        lines: [
          { form: 'ἔτι χρόνον μικρὸν μεθ᾽ ὑμῶν εἰμι', sound: 'E-tee KHRO-non mee-KRON meth hoo-MON ee-MEE', gloss: 'I am with you a little longer', href: '/lexicon/G3326' },
          { form: 'ὑπάγω πρὸς τὸν πέμψαντά με', sound: 'hoo-PA-go pros ton PEM-psan-ta me', gloss: 'I am going to him who sent me', note: 'present', href: '/lexicon/G3992' },
        ],
      },
      {
        title: 'Where I am',
        body: 'They will seek him and not find him. ὅπου εἰμὶ ἐγώ, where I am, you cannot come. The main verb of that sentence is δύνασθε, you are able; εἰμί stays inside the ὅπου clause. The Jews wonder where he means to go.',
        lines: [
          { form: 'ζητήσετέ με καὶ οὐχ εὑρήσετέ με', sound: 'dzay-TAY-se-te me kahee ookh hyoo-RAY-se-te me', gloss: 'you will seek me and you will not find me', href: '/lexicon/G2147' },
          { form: 'ὅπου εἰμὶ ἐγὼ ὑμεῖς οὐ δύνασθε ἐλθεῖν', sound: 'HO-poo ee-MEE e-GO hoo-MICE oo DOO-nas-the el-THIN', gloss: 'where I am you cannot come', note: 'εἰμί is inside the ὅπου clause', href: '/lexicon/G3699' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is ὑπάγω in verse 33, and how do you render it?', answer: 'Present: I am going.' },
      { prompt: 'In ὅπου εἰμὶ ἐγώ, which verb is the main verb of the sentence?', answer: 'δύνασθε, you are able; εἰμί belongs inside the ὅπου clause.' },
      { prompt: 'What does ἔτι χρόνον μικρόν add to the sentence?', answer: 'Yet a little time: he will be with them only a short while longer.' },
    ],
  }
}

function ifAnyoneThirsts(): CourseLesson {
  return {
    slug: 'if-anyone-thirsts',
    title: 'If anyone thirsts',
    aim: 'Read John 7:37–39 and meet ἐρχέσθω, a third-person command, let him come.',
    practices: ['Find ἐρχέσθω and πινέτω and say what kind of command each is.', 'Say both senses of ἐκ τῆς κοιλίας: out of his belly and out of his heart.'],
    passage: { reference: 'John 7:37–39', href: john7 },
    status: 'ready',
    notes: [
      {
        title: 'Third-person command ἐρχέσθω',
        body: 'On the great last day Jesus cries out: ἐάν τις διψᾷ, if anyone thirsts, ἐρχέσθω πρός με, let him come to me, καὶ πινέτω, and let him drink. ἐρχέσθω and πινέτω are commands in the third person, telling someone to let another come and drink.',
      },
    ],
    steps: [
      {
        title: 'The great day',
        body: 'It is the last day of the feast, the great day. Jesus stands and cries out. The condition ἐάν τις διψᾷ opens the invitation, and the third-person commands ἐρχέσθω and πινέτω give the response.',
        lines: [
          { form: 'τῇ ἐσχάτῃ ἡμέρᾳ τῇ μεγάλῃ τῆς ἑορτῆς', sound: 'tay es-KHA-tay hay-ME-ra tay me-GA-lay tays he-or-TACE', gloss: 'on the last day of the feast, the great day', href: '/lexicon/G1859' },
          { form: 'ἐάν τις διψᾷ ἐρχέσθω πρός με', sound: 'e-AN tis dips-A er-KHES-tho pros me', gloss: 'if anyone thirsts, let him come to me', note: 'ἐρχέσθω: third-person command', href: '/lexicon/G2064' },
          { form: 'καὶ πινέτω', sound: 'kahee pee-NE-to', gloss: 'and let him drink', href: '/lexicon/G4095' },
        ],
      },
      {
        title: 'Rivers of living water',
        body: 'The one who believes in him will have rivers flow from within. ἐκ τῆς κοιλίας is literally out of his belly; the reader\'s English is out of his heart. Say both. ῥεύσουσιν is future, will flow.',
        lines: [
          { form: 'ὁ πιστεύων εἰς ἐμέ', sound: 'ho pee-STYOO-on ice e-ME', gloss: 'whoever believes in me', href: '/lexicon/G4100' },
          { form: 'ποταμοὶ ἐκ τῆς κοιλίας αὐτοῦ ῥεύσουσιν ὕδατος ζῶντος', sound: 'po-ta-MOY ek tays koy-LEE-as ow-TOO HRYOO-soo-sin HOO-da-tos DZON-tos', gloss: 'rivers of living water will flow out of his heart', note: 'κοιλία is belly; English: heart', href: '/lexicon/G2198' },
        ],
      },
      {
        title: 'He spoke of the Spirit',
        body: 'John explains that Jesus said this about the Spirit, whom believers were to receive. The Spirit had not yet been given, because Jesus was not yet glorified. ἐδοξάσθη is aorist passive, was glorified.',
        lines: [
          { form: 'τοῦτο δὲ εἶπεν περὶ τοῦ πνεύματος', sound: 'TOO-to de EE-pen pe-REE too PNYOO-ma-tos', gloss: 'now this he said about the Spirit', href: '/lexicon/G2036' },
          { form: 'οὔπω γὰρ ἦν πνεῦμα', sound: 'OO-po gar ayn PNYOO-ma', gloss: 'for the Spirit was not yet', note: 'The reader’s English is had not been given.', href: '/lexicon/G3768' },
          { form: 'Ἰησοῦς οὐδέπω ἐδοξάσθη', sound: 'ee-ay-SOOS oo-DE-po e-dox-AS-thay', gloss: 'Jesus was not yet glorified', href: '/lexicon/G1392' },
        ],
      },
    ],
    checks: [
      { prompt: 'What kind of command is ἐρχέσθω, and how do you render it?', answer: 'A third-person command: let him come.' },
      { prompt: 'What does ἐκ τῆς κοιλίας literally say, and what is the reader\'s English?', answer: 'Literally out of his belly; the English sense is out of his heart.' },
      { prompt: 'What tense is ῥεύσουσιν, and what does it promise?', answer: 'Future: rivers will flow.' },
    ],
  }
}

function noOneEverSpoke(): CourseLesson {
  return {
    slug: 'no-one-ever-spoke',
    title: 'No one ever spoke like this',
    aim: 'Read John 7:40–52 and use οὐδέποτε to hear the officers\' plain verdict, and ἐγείρεται for a general present fact.',
    practices: ['Read οὐδέποτε ἐλάλησεν οὕτως ἄνθρωπος and say who says it.', 'Find the ὅτι clause in verse 52 and name its verb.'],
    passage: { reference: 'John 7:40–52', href: john7 },
    status: 'ready',
    notes: [
      {
        title: 'οὐδέποτε, never',
        body: 'οὐδέποτε means never. The officers answer: οὐδέποτε ἐλάλησεν οὕτως ἄνθρωπος, no one ever spoke like this man. In verse 52, ἐκ τῆς Γαλιλαίας προφήτης οὐκ ἐγείρεται, no prophet arises from Galilee; ἐγείρεται is present, stating a general fact.',
      },
    ],
    steps: [
      {
        title: 'The crowd divided',
        body: 'Some of the crowd say this really is the Prophet; others say he is the Christ. Some object that the Christ does not come from Galilee, and the Scripture says he comes from David\'s offspring and from Bethlehem. ἔρχεται is present, comes.',
        lines: [
          { form: 'οὗτός ἐστιν ἀληθῶς ὁ προφήτης', sound: 'HOO-tos ES-tin a-lay-THOCE ho pro-FAY-tace', gloss: 'this really is the Prophet', href: '/lexicon/G4396' },
          { form: 'ἐκ τοῦ σπέρματος Δαυὶδ καὶ ἀπὸ Βηθλέεμ', sound: 'ek too SPER-ma-tos dow-ID kahee a-PO bay-THLE-em', gloss: 'from the offspring of David and from Bethlehem', href: '/lexicon/G965' },
        ],
      },
      {
        title: 'No one ever spoke like this',
        body: 'The officers come back empty-handed. Asked why they did not bring him, they answer with οὐδέποτε: no one ever spoke like this man. The Pharisees scoff and ask whether any ruler or Pharisee has believed.',
        lines: [
          { form: 'διὰ τί οὐκ ἠγάγετε αὐτόν', sound: 'dee-A tee ook ay-GA-ghe-te ow-TON', gloss: 'why did you not bring him', href: '/lexicon/G71' },
          { form: 'οὐδέποτε ἐλάλησεν οὕτως ἄνθρωπος', sound: 'oo-DE-po-te e-LA-lay-sen HOO-toce AN-thro-pos', gloss: 'no one ever spoke like this man', note: 'οὐδέποτε: never', href: '/lexicon/G3763' },
        ],
      },
      {
        title: 'Nicodemus objects',
        body: 'Nicodemus, who had come to him before, asks whether the law judges a man without first hearing him. The others reply with a sneer: are you from Galilee too? Their claim is that no prophet arises from Galilee. ἐγείρεται is present, a general fact; it sits inside the ὅτι clause, not as the main verb.',
        lines: [
          { form: 'μὴ ὁ νόμος ἡμῶν κρίνει τὸν ἄνθρωπον', sound: 'may ho NO-mos hay-MON KREE-nee ton AN-thro-pon', gloss: 'does our law judge a man', href: '/lexicon/G2919' },
          { form: 'μὴ καὶ σὺ ἐκ τῆς Γαλιλαίας εἶ', sound: 'may kahee soo ek tays ga-lee-LAHEE-as ee', gloss: 'are you from Galilee too', href: '/lexicon/G1056' },
          { form: 'ὅτι ἐκ τῆς Γαλιλαίας προφήτης οὐκ ἐγείρεται', sound: 'HO-tee ek tays ga-lee-LAHEE-as pro-FAY-tace ook e-GHEE-re-tahee', gloss: 'that no prophet arises from Galilee', note: 'ἐγείρεται is present, general fact', href: '/lexicon/G1453' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does οὐδέποτε mean, and what is the officers\' verdict?', answer: 'Never; no one ever spoke like this man.' },
      { prompt: 'What tense is ἐγείρεται in verse 52, and what kind of statement is it?', answer: 'Present, stating a general fact: no prophet arises from Galilee.' },
      { prompt: 'In verse 52, is ἐγείρεται the main verb of the sentence?', answer: 'No; it stands inside the ὅτι clause, which gives the content of what they tell him to see.' },
    ],
  }
}

function sinNoMore(): CourseLesson {
  return {
    slug: 'sin-no-more',
    title: 'Sin no more',
    aim: 'Read the close of the adulteress scene and meet μηκέτι with a present command.',
    practices: ['Read 8:7 aloud and find the command βαλέτω.', 'Read 8:11 and mark the two commands πορεύου and ἁμάρτανε.'],
    passage: { reference: 'John 8:1–11', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'μηκέτι with a command',
        body: 'μηκέτι means no longer. With the command ἁμάρτανε it is: from now on, sin no more. The reader’s English is sin no more.',
      },
    ],
    steps: [
      {
        title: 'The woman in the midst',
        body: 'The scribes and Pharisees set a woman in the middle and state the charge. The participle κατειλημμένην describes her as caught. Their question to Jesus ends the scene\'s setup.',
        lines: [
          { form: 'γυναῖκα ἐπὶ μοιχείᾳ κατειλημμένην', sound: 'goo-NAHEE-ka e-PEE moy-KHEE-a ka-tee-laym-ME-nayn', gloss: 'a woman caught in adultery', href: '/lexicon/G2638' },
          { form: 'ἐν μέσῳ', sound: 'en ME-so', gloss: 'in the midst', href: '/lexicon/G3319' },
        ],
      },
      {
        title: 'The test and the writing',
        body: 'They press Jesus to test him. ἵνα ἔχωσιν κατηγορεῖν gives the purpose they had in mind. Jesus bends down and writes on the ground.',
        lines: [
          { form: 'τοῦτο δὲ ἔλεγον πειράζοντες αὐτόν', sound: 'TOO-to de E-le-gon pee-RA-dzon-tes ow-TON', gloss: 'they said this to test him', href: '/lexicon/G3985' },
          { form: 'εἰς τὴν γῆν', sound: 'ice tayn GHAYN', gloss: 'on the ground', href: '/lexicon/G1093' },
        ],
      },
      {
        title: 'The command to the woman',
        body: 'After the accusers leave, Jesus speaks to the woman alone. He does not condemn her, and he gives two commands. The second, with μηκέτι, tells her to sin no longer.',
        lines: [
          { form: 'οὐδὲ ἐγώ σε κατακρίνω', sound: 'oo-DE e-GO se ka-ta-KREE-no', gloss: 'neither do I condemn you', href: '/lexicon/G2632' },
          { form: 'πορεύου καὶ ἀπὸ τοῦ νῦν μηκέτι ἁμάρτανε', sound: 'po-RYOO-oo kahee a-PO too noon may-KE-tee ha-MAR-ta-ne', gloss: 'go, and from now on sin no more', href: '/lexicon/G264' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 8:11, what does μηκέτι add to ἁμάρτανε?', answer: 'It means no longer: stop sinning from now on.' },
      { prompt: 'What is the reader’s English of πορεύου καὶ ἀπὸ τοῦ νῦν μηκέτι ἁμάρτανε?', answer: 'Go, and from now on sin no more. μηκέτι is no longer.' },
      { prompt: 'In 8:11, does Jesus condemn the woman?', answer: 'No; he says οὐδὲ ἐγώ σε κατακρίνω, neither do I condemn you.' },
    ],
  }
}

function lightOfTheWorld(): CourseLesson {
  return {
    slug: 'light-of-the-world',
    title: 'I am the light of the world',
    aim: 'Read Jesus\' testimony in the temple and learn οὐ μή with a subjunctive.',
    practices: ['Read 8:12 and locate οὐ μή before περιπατήσῃ.', 'Read 8:13–18 and list who bears witness.'],
    passage: { reference: 'John 8:12–20', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'οὐ μή with a subjunctive',
        body: 'οὐ μή before a subjunctive is a strong denial: it will certainly not happen. In ὁ ἀκολουθῶν ἐμοὶ οὐ μὴ περιπατήσῃ ἐν τῇ σκοτίᾳ, περιπατήσῃ is subjunctive inside οὐ μή, not a bare future. The English will not walk carries the same certainty.',
      },
    ],
    steps: [
      {
        title: 'The light and the follower',
        body: 'Jesus calls himself the light of the world. The participle ὁ ἀκολουθῶν names the one who follows. That follower is promised a strong negative about walking in darkness.',
        lines: [
          { form: 'ἐγώ εἰμι τὸ φῶς τοῦ κόσμου', sound: 'e-GO ee-MEE to FOS too KOS-moo', gloss: 'I am the light of the world', href: '/lexicon/G2889' },
          { form: 'ὁ ἀκολουθῶν ἐμοὶ οὐ μὴ περιπατήσῃ ἐν τῇ σκοτίᾳ', sound: 'ho a-ko-loo-THON e-MOY oo may pe-ree-pa-TAY-say en tay sko-TEE-a', gloss: 'whoever follows me will not walk in darkness', note: 'οὐ μή with the subjunctive: a strong not. He will not walk in the darkness.', href: '/lexicon/G4043' },
        ],
      },
      {
        title: 'Two witnesses',
        body: 'The Pharisees object that a man\'s witness about himself is not true. Jesus answers that his testimony is true because he knows where he came from and where he goes. He then cites the Law: the testimony of two is true.',
        lines: [
          { form: 'ἡ μαρτυρία σου οὐκ ἔστιν ἀληθής', sound: 'hay mar-too-REE-a soo ook ES-tin a-lay-THACE', gloss: 'your testimony is not true', href: '/lexicon/G227' },
          { form: 'δύο ἀνθρώπων ἡ μαρτυρία ἀληθής ἐστιν', sound: 'DOO-o an-THRO-pon hay mar-too-REE-a a-lay-THACE ES-tin', gloss: 'the testimony of two people is true', href: '/lexicon/G227' },
        ],
      },
      {
        title: 'No one arrested him',
        body: 'Jesus teaches in the treasury of the temple. No one seizes him, and the reason is given with ὅτι. His hour had not yet come.',
        lines: [
          { form: 'ἐν τῷ γαζοφυλακίῳ διδάσκων', sound: 'en to ga-dzo-foo-la-KEE-o dee-DA-skon', gloss: 'teaching in the treasury', href: '/lexicon/G1321' },
          { form: 'οὐδεὶς ἐπίασεν αὐτόν', sound: 'oo-DICE e-PEE-a-sen ow-TON', gloss: 'no one arrested him', href: '/lexicon/G4084' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 8:12, what mood is περιπατήσῃ and what does οὐ μή do?', answer: 'It is subjunctive; οὐ μή makes a strong denial, will certainly not.' },
      { prompt: 'In 8:12, what does the follower receive instead of darkness?', answer: 'τὸ φῶς τῆς ζωῆς, the light of life.' },
      { prompt: 'What is the reader’s English of ἐγώ εἰμι τὸ φῶς τοῦ κόσμου?', answer: 'I am the light of the world.' },
    ],
  }
}

function dieInYourSins(): CourseLesson {
  return {
    slug: 'die-in-your-sins',
    title: 'You will die in your sins',
    aim: 'Read the warnings of 8:21–30 and meet the future ἀποθανεῖσθε.',
    practices: ['Read 8:24 and find the main verb of the result.', 'Read 8:28 and note what follows ὅταν.'],
    passage: { reference: 'John 8:21–30', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'The future ἀποθανεῖσθε',
        body: 'ἀποθανεῖσθε is future, you will die. In ἐὰν γὰρ μὴ πιστεύσητε ὅτι ἐγώ εἰμι, ἀποθανεῖσθε, it is the main verb of the result. πιστεύσητε sits inside ἐὰν μή, and ἐγώ εἰμι sits inside ὅτι; neither is the main verb. The English adds he: that I am he.',
      },
    ],
    steps: [
      {
        title: 'Going away and seeking',
        body: 'Jesus says he is going away and that they will seek him. He warns that they will die in their sin. Where he goes, they cannot come.',
        lines: [
          { form: 'ἐγὼ ὑπάγω', sound: 'e-GO hoo-PA-go', gloss: 'I am going away', href: '/lexicon/G5217' },
          { form: 'ἐν τῇ ἁμαρτίᾳ ὑμῶν ἀποθανεῖσθε', sound: 'en tay ha-mar-TEE-a hoo-MON a-po-tha-NIS-the', gloss: 'you will die in your sin', href: '/lexicon/G599' },
        ],
      },
      {
        title: 'From below and from above',
        body: 'Jesus contrasts their origin with his. They are from below and from this world; he is from above. The preposition ἐκ marks the source.',
        lines: [
          { form: 'ὑμεῖς ἐκ τῶν κάτω ἐστέ', sound: 'hoo-MICE ek ton KA-to es-TE', gloss: 'you are from below', href: '/lexicon/G2736' },
          { form: 'ἐγὼ ἐκ τῶν ἄνω εἰμί', sound: 'e-GO ek ton A-no ee-MEE', gloss: 'I am from above', href: '/lexicon/G507' },
        ],
      },
      {
        title: 'Lifted up',
        body: 'Jesus speaks of the Son of Man being lifted up. Then they will know who he is. He does nothing on his own, but speaks as the Father taught him.',
        lines: [
          { form: 'ὅταν ὑψώσητε τὸν υἱὸν τοῦ ἀνθρώπου', sound: 'HO-tan hoops-O-say-te ton hwee-ON too an-THRO-poo', gloss: 'when you have lifted up the Son of Man', href: '/lexicon/G5312' },
          { form: 'καθὼς ἐδίδαξέν με ὁ πατὴρ ταῦτα λαλῶ', sound: 'ka-THOCE e-DEE-dax-en me ho pa-TAYR TOW-ta la-LO', gloss: 'I speak just as the Father taught me', href: '/lexicon/G2980' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 8:24, which verb is the main verb of the result?', answer: 'ἀποθανεῖσθε, you will die.' },
      { prompt: 'In 8:24, what is the role of ἐγώ εἰμι?', answer: 'It stands inside ὅτι, the content of believing: that I am he.' },
      { prompt: 'In 8:23, what does ἐκ mark in ὑμεῖς ἐκ τῶν κάτω ἐστέ?', answer: 'Origin: you are from below.' },
    ],
  }
}

function theTruthWillFreeYou(): CourseLesson {
  return {
    slug: 'the-truth-will-free-you',
    title: 'The truth will set you free',
    aim: 'Read 8:31–36 and meet the future ἐλευθερώσει, will set free.',
    practices: ['Read 8:32 and find both future verbs.', 'Read 8:34 and identify the genitive τῆς ἁμαρτίας.'],
    passage: { reference: 'John 8:31–36', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'The future ἐλευθερώσει',
        body: 'ἐλευθερώσει is future, will set free. In καὶ γνώσεσθε τὴν ἀλήθειαν καὶ ἡ ἀλήθεια ἐλευθερώσει ὑμᾶς, γνώσεσθε is also future, you will know. The promise is that knowing the truth leads to freedom.',
      },
    ],
    steps: [
      {
        title: 'Abiding in the word',
        body: 'Jesus speaks to Jews who had believed him. The condition ἐὰν μείνητε names abiding in his word. Those who abide are truly his disciples.',
        lines: [
          { form: 'ἐὰν ὑμεῖς μείνητε ἐν τῷ λόγῳ τῷ ἐμῷ', sound: 'e-AN hoo-MICE MEE-nay-te en to LO-go to e-MO', gloss: 'if you abide in my word', href: '/lexicon/G3306' },
          { form: 'ἀληθῶς μαθηταί μού ἐστε', sound: 'a-lay-THOCE ma-thay-TAHEE moo es-TE', gloss: 'you are truly my disciples', href: '/lexicon/G3101' },
          { form: 'γνώσεσθε τὴν ἀλήθειαν καὶ ἡ ἀλήθεια ἐλευθερώσει ὑμᾶς', sound: 'GNO-ses-the tayn a-LAY-thee-an kahee hay a-LAY-thee-a e-lyoo-the-RO-see hoo-MAS', gloss: 'you will know the truth, and the truth will set you free', note: 'Both verbs are future. ἐλευθερώσει is will set free.', href: '/lexicon/G1659' },
        ],
      },
      {
        title: 'Slave of sin',
        body: 'They claim never to have been enslaved. Jesus answers that everyone who practices sin is a slave of sin. The genitive τῆς ἁμαρτίας names the master.',
        lines: [
          { form: 'πᾶς ὁ ποιῶν τὴν ἁμαρτίαν', sound: 'PAS ho poy-ON tayn ha-mar-TEE-an', gloss: 'everyone who practices sin', href: '/lexicon/G4160' },
          { form: 'δοῦλός ἐστιν τῆς ἁμαρτίας', sound: 'DOO-los ES-tin tays ha-mar-TEE-as', gloss: 'is a slave of sin', href: '/lexicon/G266' },
        ],
      },
      {
        title: 'The Son remains',
        body: 'The slave does not remain in the house forever, but the son remains. The Son\'s freedom is the freedom that lasts.',
        lines: [
          { form: 'ὁ δὲ δοῦλος οὐ μένει ἐν τῇ οἰκίᾳ εἰς τὸν αἰῶνα', sound: 'ho de DOO-los oo ME-nee en tay oy-KEE-a ice ton ahee-O-na', gloss: 'the slave does not remain in the house forever', href: '/lexicon/G3306' },
          { form: 'ὁ υἱὸς μένει εἰς τὸν αἰῶνα', sound: 'ho hwee-OS ME-nee ice ton ahee-O-na', gloss: 'the son remains forever', href: '/lexicon/G3306' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 8:32, what will the truth do?', answer: 'ἐλευθερώσει ὑμᾶς, it will set you free.' },
      { prompt: 'In 8:34, what case is τῆς ἁμαρτίας and what does it express?', answer: 'Genitive; it names the master: a slave of sin.' },
      { prompt: 'In 8:35, who remains in the house forever?', answer: 'The son, not the slave.' },
    ],
  }
}

function ofYourFather(): CourseLesson {
  return {
    slug: 'of-your-father',
    title: 'Of your father the devil',
    aim: 'Read 8:37–47 and learn ἐκ with the genitive for origin.',
    practices: ['Read 8:44 and find the phrase with ἐκ τοῦ πατρός.', 'Read 8:47 and note who hears God\'s words.'],
    passage: { reference: 'John 8:37–47', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'ἐκ with the genitive for origin',
        body: 'ἐκ with the genitive names origin or source. In ὑμεῖς ἐκ τοῦ πατρὸς τοῦ διαβόλου ἐστέ, the phrase tells whose children they are: of your father the devil. ἐστέ is the main verb. Verbs inside ὅτι or ὅταν in this passage are not the main verb.',
      },
    ],
    steps: [
      {
        title: 'Abraham\'s offspring',
        body: 'Jesus grants that they are Abraham\'s offspring. Yet they seek to kill him because his word finds no place in them. He speaks what he has seen with the Father.',
        lines: [
          { form: 'σπέρμα Ἀβραάμ ἐστε', sound: 'SPER-ma a-bra-AM es-TE', gloss: 'you are offspring of Abraham', href: '/lexicon/G11' },
          { form: 'ζητεῖτέ με ἀποκτεῖναι', sound: 'dzay-TEE-te me a-po-KTEE-nahee', gloss: 'you seek to kill me', href: '/lexicon/G615' },
        ],
      },
      {
        title: 'Works and father',
        body: 'They claim God as their father. Jesus answers that if God were their father, they would love him. He came from God and was sent by him.',
        lines: [
          { form: 'εἰ ὁ θεὸς πατὴρ ὑμῶν ἦν ἠγαπᾶτε ἂν ἐμέ', sound: 'ee ho the-OS pa-TAYR hoo-MON ayn ay-ga-PA-te an e-ME', gloss: 'if God were your Father, you would love me', href: '/lexicon/G25' },
          { form: 'ἐκ τοῦ θεοῦ ἐξῆλθον', sound: 'ek too the-OO ex-AYL-thon', gloss: 'I came from God', href: '/lexicon/G1831' },
        ],
      },
      {
        title: 'The father of lies',
        body: 'Jesus names their father as the devil, a murderer from the beginning. When he lies, he speaks from his own character. The contrast is with the one who is of God and hears his words.',
        lines: [
          { form: 'ὑμεῖς ἐκ τοῦ πατρὸς τοῦ διαβόλου ἐστὲ', sound: 'hoo-MICE ek too pa-TROS too dee-a-BO-loo es-TE', gloss: 'you are of your father the devil', note: 'ἐκ with the genitive: of your father the devil. ἐστὲ is the main verb.', href: '/lexicon/G1228' },
          { form: 'ὁ ὢν ἐκ τοῦ θεοῦ τὰ ῥήματα τοῦ θεοῦ ἀκούει', sound: 'ho ON ek too the-OO ta HRAY-ma-ta too the-OO a-KOO-ee', gloss: 'whoever is of God hears the words of God', href: '/lexicon/G191' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 8:44, what does ἐκ τοῦ πατρὸς τοῦ διαβόλου express?', answer: 'Origin: you are of your father the devil.' },
      { prompt: 'In 8:44, which verb is the main verb of the sentence?', answer: 'ἐστὲ, you are. It is the main verb. The phrase with ἐκ tells whose they are.' },
      { prompt: 'In 8:47, why do they not hear God\'s words?', answer: 'Because they are not of God.' },
    ],
  }
}

function beforeAbraham(): CourseLesson {
  return {
    slug: 'before-abraham',
    title: 'Before Abraham was, I am',
    aim: 'Read 8:48–59 and learn πρίν with the infinitive.',
    practices: ['Read 8:58 and find the infinitive after πρίν.', 'Read 8:51 and note the strong denial οὐ μή.'],
    passage: { reference: 'John 8:48–59', href: john8 },
    status: 'ready',
    notes: [
      {
        title: 'πρίν with the infinitive',
        body: 'πρίν with the infinitive means before an event happens. In πρὶν Ἀβραὰμ γενέσθαι ἐγὼ εἰμί, γενέσθαι is the infinitive, not the main verb; εἰμί is the main verb. The Greek says before Abraham came to be, and the English renders it before Abraham was.',
      },
    ],
    steps: [
      {
        title: 'Accusations and honor',
        body: 'The Jews accuse Jesus of being a Samaritan and having a demon. He denies the demon and says he honors his Father. He does not seek his own glory.',
        lines: [
          { form: 'ἐγὼ δαιμόνιον οὐκ ἔχω', sound: 'e-GO dahee-MO-nee-on ook E-kho', gloss: 'I do not have a demon', href: '/lexicon/G2192' },
          { form: 'τιμῶ τὸν πατέρα μου', sound: 'tee-MO ton pa-TE-ra moo', gloss: 'I honor my Father', href: '/lexicon/G5091' },
        ],
      },
      {
        title: 'Keeping his word',
        body: 'Jesus promises that if anyone keeps his word, he will never see death. The Jews object that Abraham and the prophets died. Jesus answers that Abraham rejoiced to see his day.',
        lines: [
          { form: 'ἐάν τις τὸν ἐμὸν λόγον τηρήσῃ', sound: 'e-AN tis ton e-MON LO-gon tay-RAY-say', gloss: 'if anyone keeps my word', href: '/lexicon/G5083' },
          { form: 'Ἀβραὰμ ὁ πατὴρ ὑμῶν ἠγαλλιάσατο ἵνα ἴδῃ τὴν ἡμέραν τὴν ἐμὴν', sound: 'a-bra-AM ho pa-TAYR hoo-MON ay-gal-lee-A-sa-to HEE-na EE-day tayn hay-ME-ran tayn e-MAYN', gloss: 'your father Abraham rejoiced that he would see my day', note: 'ἠγαλλιάσατο is the main verb, he rejoiced. ἵνα ἴδῃ tells what he rejoiced to see. It is not purpose, and ἴδῃ is not the main verb.', href: '/lexicon/G1492' },
        ],
      },
      {
        title: 'Before Abraham',
        body: 'They note that Jesus is not yet fifty years old. He answers with the solemn ἀμὴν ἀμὴν λέγω ὑμῖν. The infinitive γενέσθαι follows πρίν, and εἰμί is the main verb.',
        lines: [
          { form: 'πεντήκοντα ἔτη οὔπω ἔχεις', sound: 'pen-TAY-kon-ta E-tay OO-po E-khice', gloss: 'you are not yet fifty years old', href: '/lexicon/G2192' },
          { form: 'πρὶν Ἀβραὰμ γενέσθαι ἐγὼ εἰμί', sound: 'PRIN a-bra-AM ghe-NES-thahee e-GO ee-MEE', gloss: 'before Abraham came to be, I am', note: 'γενέσθαι is the infinitive, came to be. εἰμί is the main verb, I am. The reader’s English is Before Abraham was, I am.', href: '/lexicon/G1096' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 8:58, which word is the infinitive and which is the main verb?', answer: 'γενέσθαι is the infinitive; εἰμί is the main verb.' },
      { prompt: 'In 8:58, how does the English render γενέσθαι?', answer: 'As was: before Abraham was, I am.' },
      { prompt: 'In Ἀβραὰμ ὁ πατὴρ ὑμῶν ἠγαλλιάσατο ἵνα ἴδῃ, which verb is the main verb?', answer: 'ἠγαλλιάσατο, he rejoiced. ἴδῃ is inside ἵνα, which tells what he rejoiced to see.' },
    ],
  }
}

function goAndWash(): CourseLesson {
  return {
    slug: 'go-and-wash',
    title: 'Go, wash',
    aim: 'Read the healing of the blind man and recognize the middle command νίψαι and its aorist middle fulfillment ἐνίψατο.',
    practices: ['Match ὕπαγε νίψαι to the ESV \'Go, wash.\'', 'Trace ἐνίψατο and ἦλθεν βλέπων in verse 7.'],
    passage: { reference: 'John 9:1–7', href: john9 },
    status: 'ready',
    notes: [
      {
        title: 'The middle command and its answer',
        body: 'νίψαι is a middle command: wash. The reader’s English is wash. The man does that with ἐνίψατο, he washed, and ἦλθεν βλέπων, he came back seeing.',
      },
    ],
    steps: [
      {
        title: 'A man blind from birth',
        body: 'Jesus sees a man blind from birth. The phrase ἐκ γενετῆς means from birth. Watch the main verb εἶδεν, he saw.',
        lines: [
          { form: 'Καὶ παράγων εἶδεν ἄνθρωπον τυφλὸν ἐκ γενετῆς', sound: 'kahee pa-RA-gon EE-den AN-thro-pon too-FLON ek ghe-ne-TACE', gloss: 'And passing by he saw a man blind from birth', note: 'εἶδεν is the main verb.', href: '/lexicon/G1492' },
        ],
      },
      {
        title: 'Who sinned?',
        body: 'The disciples ask who sinned. Their ἵνα clause states the result they assume, that he was born blind; it is not purpose. γεννηθῇ is inside that clause, not the main verb.',
        lines: [
          { form: 'καὶ ἠρώτησαν αὐτὸν οἱ μαθηταὶ αὐτοῦ λέγοντες ῥαββί', sound: 'kahee ay-RO-tay-san ow-TON hoy ma-thay-TAHEE ow-TOO LE-gon-tes hrab-BEE', gloss: 'and his disciples asked him, saying, Rabbi', note: 'ἠρώτησαν is the main verb.', href: '/lexicon/G2065' },
          { form: 'τίς ἥμαρτεν οὗτος ἢ οἱ γονεῖς αὐτοῦ ἵνα τυφλὸς γεννηθῇ', sound: 'tis HAY-mar-ten HOO-tos AY hoy go-NICE ow-TOO HEE-na too-FLOS ghen-nay-THAY', gloss: 'who sinned, this man or his parents, that he was born blind', note: 'ἵνα gives the content of the question, not purpose.', href: '/lexicon/G2443' },
        ],
      },
      {
        title: 'Go, wash',
        body: 'Jesus denies that anyone sinned to cause this; the ἀλλ᾽ ἵνα clause is purpose: so that the works of God might be displayed. Then he sends the man with the middle command νίψαι. The man washes and comes back seeing.',
        lines: [
          { form: 'ἀλλ᾽ ἵνα φανερωθῇ τὰ ἔργα τοῦ θεοῦ ἐν αὐτῷ', sound: 'all HEE-na fa-ne-ro-THAY ta ER-ga too the-OO en ow-TO', gloss: 'but so that the works of God might be displayed in him', note: 'ἵνα is purpose here; φανερωθῇ is not the main verb.', href: '/lexicon/G2443' },
          { form: 'ὕπαγε νίψαι εἰς τὴν κολυμβήθραν τοῦ Σιλωάμ', sound: 'HOO-pa-ghe NIPS-ahee ice tayn ko-loom-BAY-thran too see-lo-AM', gloss: 'Go, wash in the pool of Siloam', note: 'νίψαι is a middle command: wash yourself.', href: '/lexicon/G3538' },
          { form: 'ἀπῆλθεν οὖν καὶ ἐνίψατο καὶ ἦλθεν βλέπων', sound: 'a-PAYL-then oon kahee e-NIPS-a-to kahee AYL-then BLE-pon', gloss: 'So he went and washed and came back seeing', note: 'ἐνίψατο answers the command.', href: '/lexicon/G3538' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does the middle νίψαι tell the man to do?', answer: 'Wash. It is a middle command, and the reader’s English is wash.' },
      { prompt: 'In 9:3, is ἀλλ᾽ ἵνα φανερωθῇ purpose or content?', answer: 'Purpose: so that the works of God might be displayed.' },
      { prompt: 'What two verbs report what the man did after the command?', answer: 'ἐνίψατο, he washed, and ἦλθεν βλέπων, he came back seeing.' },
    ],
  }
}

function iAmTheMan(): CourseLesson {
  return {
    slug: 'i-am-the-man',
    title: 'I am the man',
    aim: 'Read the neighbors\' questions and the man\'s answers, noticing the aorist passive ἠνεῴχθησαν, were opened.',
    practices: ['Read πῶς οὖν ἠνεῴχθησάν σου οἱ ὀφθαλμοί as \'How then were your eyes opened?\'', 'Find ἐγώ εἰμι in verse 9 and match it to \'I am the man.\''],
    passage: { reference: 'John 9:8–12', href: john9 },
    status: 'ready',
    notes: [
      {
        title: 'Were opened',
        body: 'ἠνεῴχθησαν is aorist passive: were opened. The eyes are the subject; no one is named as opener in that clause. The man simply says ἐγώ εἰμι, I am, and the English supplies the man.',
      },
    ],
    steps: [
      {
        title: 'Is this not the beggar?',
        body: 'The neighbors speak about the man who used to sit and beg. The participle θεωροῦντες describes them; ἔλεγον is the main verb. The ὅτι clause reports what they had seen before.',
        lines: [
          { form: 'Οἱ οὖν γείτονες καὶ οἱ θεωροῦντες αὐτὸν τὸ πρότερον', sound: 'hoy oon GHEE-to-nes kahee hoy the-o-ROON-tes ow-TON to PRO-te-ron', gloss: 'The neighbors and those who had seen him before', note: 'These words name the people. The verb ἔλεγον comes later in the verse.', href: '/lexicon/G2334' },
          { form: 'οὐχ οὗτός ἐστιν ὁ καθήμενος καὶ προσαιτῶν', sound: 'ookh HOO-tos ES-tin ho ka-THAY-me-nos kahee pro-sahee-TON', gloss: 'Is this not the man who used to sit and beg?', note: 'ἐστιν is the main verb of the question.', href: '/lexicon/G4319' },
        ],
      },
      {
        title: 'I am the man',
        body: 'Some say it is he; others say he is like him. The man keeps saying ἐγώ εἰμι, I am. The ὅτι before it only introduces his words.',
        lines: [
          { form: 'ἄλλοι ἔλεγον ὅτι οὗτός ἐστιν', sound: 'AL-loy E-le-gon HO-tee HOO-tos ES-tin', gloss: 'Some said, It is he', note: 'ἐστιν is inside ὅτι, not the main verb of the sentence.', href: '/lexicon/G3004' },
          { form: 'ἐκεῖνος ἔλεγεν ὅτι ἐγώ εἰμι', sound: 'e-KEE-nos E-le-ghen HO-tee e-GO ee-MEE', gloss: 'He kept saying, I am', note: 'ἐγώ εἰμι is inside ὅτι. The reader’s English adds the man: I am the man.', href: '/lexicon/G3004' },
        ],
      },
      {
        title: 'How were your eyes opened?',
        body: 'They ask how his eyes were opened. The aorist passive ἠνεῴχθησαν names the eyes as subject. The man answers with the command he received and his obedience.',
        lines: [
          { form: 'ἔλεγον οὖν αὐτῷ πῶς οὖν ἠνεῴχθησάν σου οἱ ὀφθαλμοί', sound: 'E-le-gon oon ow-TO POS oon ay-ne-O-khthay-san soo hoy o-fthal-MOY', gloss: 'So they said to him, Then how were your eyes opened?', note: 'ἠνεῴχθησαν is aorist passive.', href: '/lexicon/G455' },
          { form: 'ὕπαγε εἰς τὸν Σιλωὰμ καὶ νίψαι', sound: 'HOO-pa-ghe ice ton see-lo-AM kahee NIPS-ahee', gloss: 'Go to Siloam and wash', note: 'The command is inside the ὅτι of his report.', href: '/lexicon/G3538' },
          { form: 'ἀπελθὼν οὖν καὶ νιψάμενος ἀνέβλεψα', sound: 'a-pel-THON oon kahee nips-A-me-nos a-NE-bleps-a', gloss: 'So I went and washed and received my sight', note: 'ἀνέβλεψα, I received my sight.', href: '/lexicon/G308' },
        ],
      },
    ],
    checks: [
      { prompt: 'What voice and tense is ἠνεῴχθησαν?', answer: 'Aorist passive: were opened.' },
      { prompt: 'What does ἐγώ εἰμι mean here, and what does the English add?', answer: 'I am; the English adds the man: I am the man.' },
      { prompt: 'In verse 11, is νίψαι the main verb of the sentence?', answer: 'No; it is a command inside the ὅτι clause.' },
    ],
  }
}

function heIsAProphet(): CourseLesson {
  return {
    slug: 'he-is-a-prophet',
    title: 'He is a prophet',
    aim: 'Read the Pharisees\' interrogation and notice the relative phrase ἐν ᾗ ἡμέρᾳ, on the day when.',
    practices: ['Read ἦν δὲ σάββατον ἐν ᾗ ἡμέρᾳ as \'Now it was a Sabbath on the day when.\'', 'Find ὅτι προφήτης ἐστίν and match it to \'He is a prophet.\''],
    passage: { reference: 'John 9:13–17', href: john9 },
    status: 'ready',
    notes: [
      {
        title: 'The day when',
        body: 'ἐν ᾗ ἡμέρᾳ is a relative phrase: on the day on which. The main verb of that sentence is ἦν, it was. The verb inside the relative, ἐποίησεν, is not the main verb.',
      },
    ],
    steps: [
      {
        title: 'A Sabbath',
        body: 'They bring the formerly blind man to the Pharisees. The narrator notes it was a Sabbath. ἦν is the main verb; the relative clause ἐν ᾗ ἡμέρᾳ tells which day.',
        lines: [
          { form: 'Ἄγουσιν αὐτὸν πρὸς τοὺς Φαρισαίους τόν ποτε τυφλόν', sound: 'A-goo-sin ow-TON pros tooce fa-ree-SAHEE-ooce ton PO-te too-FLON', gloss: 'They brought to the Pharisees the man who had formerly been blind', note: 'Ἄγουσιν is present, they bring. The reader’s English is brought.', href: '/lexicon/G71' },
          { form: 'ἦν δὲ σάββατον ἐν ᾗ ἡμέρᾳ τὸν πηλὸν ἐποίησεν ὁ Ἰησοῦς', sound: 'ayn de SAB-ba-ton en HAY hay-ME-ra ton pay-LON e-POY-ay-sen ho ee-ay-SOOS', gloss: 'Now it was a Sabbath on the day when Jesus made the mud', note: 'ἦν is the main verb; ἐποίησεν is inside the relative.', href: '/lexicon/G4160' },
        ],
      },
      {
        title: 'How did you receive sight?',
        body: 'The Pharisees ask again how he received sight. He repeats the simple account: mud on the eyes, he washed, and now he sees.',
        lines: [
          { form: 'πάλιν οὖν ἠρώτων αὐτὸν καὶ οἱ Φαρισαῖοι πῶς ἀνέβλεψεν', sound: 'PA-lin oon ay-RO-ton ow-TON kahee hoy fa-ree-SAHEE-oy POS a-NE-bleps-en', gloss: 'So the Pharisees again asked him how he had received his sight', note: 'ἠρώτων, they were asking.', href: '/lexicon/G2065' },
          { form: 'πηλὸν ἐπέθηκέν μου ἐπὶ τοὺς ὀφθαλμοὺς καὶ ἐνιψάμην καὶ βλέπω', sound: 'pay-LON e-PE-thay-ken moo e-PEE tooce o-fthal-MOOCE kahee e-nips-A-mayn kahee BLE-po', gloss: 'He put mud on my eyes, and I washed, and I see', note: 'ἐνιψάμην, I washed myself.', href: '/lexicon/G3538' },
        ],
      },
      {
        title: 'He is a prophet',
        body: 'Some Pharisees deny the man is from God; others ask how a sinner could do such signs. They ask the blind man his verdict. His answer is inside ὅτι: He is a prophet.',
        lines: [
          { form: 'οὐκ ἔστιν οὗτος παρὰ θεοῦ ὁ ἄνθρωπος ὅτι τὸ σάββατον οὐ τηρεῖ', sound: 'ook ES-tin HOO-tos pa-RA the-OO ho AN-thro-pos HO-tee to SAB-ba-ton oo tay-REE', gloss: 'This man is not from God, for he does not keep the Sabbath', note: 'τηρεῖ is inside ὅτι.', href: '/lexicon/G5083' },
          { form: 'τί σὺ λέγεις περὶ αὐτοῦ ὅτι ἠνέῳξέν σου τοὺς ὀφθαλμούς', sound: 'tee soo LE-ghice pe-REE ow-TOO HO-tee ay-NE-ox-en soo tooce o-fthal-MOOCE', gloss: 'What do you say about him, since he has opened your eyes?', note: 'ἠνέῳξέν is inside ὅτι.', href: '/lexicon/G455' },
          { form: 'ὁ δὲ εἶπεν ὅτι προφήτης ἐστίν', sound: 'ho de EE-pen HO-tee pro-FAY-tace es-TIN', gloss: 'He said, He is a prophet', note: 'ἐστίν is inside ὅτι, not the main verb of εἶπεν.', href: '/lexicon/G2036' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of the sentence in verse 14?', answer: 'ἦν, it was.' },
      { prompt: 'What does ἐν ᾗ ἡμέρᾳ mean?', answer: 'On the day on which.' },
      { prompt: 'In verse 17, is ἐστίν the main verb of the sentence?', answer: 'No; it is inside ὅτι: He is a prophet.' },
    ],
  }
}

function heIsOfAge(): CourseLesson {
  return {
    slug: 'he-is-of-age',
    title: 'He is of age',
    aim: 'Read the parents\' cautious answer and notice ἡλικίαν ἔχει, he is of age.',
    practices: ['Read ἡλικίαν ἔχει as \'He is of age.\'', 'Find ἐρωτήσατε and read it as the command \'Ask him.\''],
    passage: { reference: 'John 9:18–23', href: john9 },
    status: 'ready',
    notes: [
      {
        title: 'Age as the object',
        body: 'ἡλικίαν is the accusative object of ἔχει: he has age, that is, he is of age. The parents push the question back with the command ἐρωτήσατε, ask him.',
      },
    ],
    steps: [
      {
        title: 'The parents are called',
        body: 'The Jews do not believe the man had been blind until they call his parents. The ὅτι clause reports what they did not believe; ἦν and ἀνέβλεψεν sit inside it.',
        lines: [
          { form: 'οὐκ ἐπίστευσαν οὖν οἱ Ἰουδαῖοι περὶ αὐτοῦ ὅτι ἦν τυφλὸς καὶ ἀνέβλεψεν', sound: 'ook e-PEE-styoo-san oon hoy ee-oo-DAHEE-oy pe-REE ow-TOO HO-tee ayn too-FLOS kahee a-NE-bleps-en', gloss: 'The Jews did not believe that he had been blind and had received his sight', note: 'ἐπίστευσαν is the main verb; ἦν and ἀνέβλεψεν are inside ὅτι.', href: '/lexicon/G4100' },
          { form: 'ἕως ὅτου ἐφώνησαν τοὺς γονεῖς αὐτοῦ', sound: 'HE-os HO-too e-FO-nay-san tooce go-NICE ow-TOO', gloss: 'until they called his parents', note: 'ἐφώνησαν, they called.', href: '/lexicon/G5455' },
        ],
      },
      {
        title: 'We know our son',
        body: 'The parents confirm he is their son and was born blind. They claim not to know how he now sees or who opened his eyes.',
        lines: [
          { form: 'οἴδαμεν ὅτι οὗτός ἐστιν ὁ υἱὸς ἡμῶν καὶ ὅτι τυφλὸς ἐγεννήθη', sound: 'OY-da-men HO-tee HOO-tos ES-tin ho hwee-OS hay-MON kahee HO-tee too-FLOS e-ghen-NAY-thay', gloss: 'We know that this is our son and that he was born blind', note: 'ἐστιν and ἐγεννήθη are inside ὅτι.', href: '/lexicon/G1080' },
          { form: 'πῶς δὲ νῦν βλέπει οὐκ οἴδαμεν ἢ τίς ἤνοιξεν αὐτοῦ τοὺς ὀφθαλμοὺς ἡμεῖς οὐκ οἴδαμεν', sound: 'POS de noon BLE-pee ook OY-da-men AY tis AY-noyx-en ow-TOO tooce o-fthal-MOOCE hay-MICE ook OY-da-men', gloss: 'But how he now sees we do not know, nor do we know who opened his eyes', note: 'οἴδαμεν is the main verb.', href: '/lexicon/G1492' },
        ],
      },
      {
        title: 'Ask him',
        body: 'They hand the question back: ask him, he is of age. The narrator explains they feared the Jews, who had agreed that anyone confessing Jesus would be put out of the synagogue. That ἵνα clause tells the content of their agreement, not a purpose of εἶπαν.',
        lines: [
          { form: 'αὐτὸν ἐρωτήσατε ἡλικίαν ἔχει αὐτὸς περὶ ἑαυτοῦ λαλήσει', sound: 'ow-TON e-ro-TAY-sa-te hay-lee-KEE-an E-khee ow-TOS pe-REE he-ow-TOO la-LAY-see', gloss: 'Ask him; he is of age. He will speak for himself', note: 'ἡλικίαν is the accusative object of ἔχει.', href: '/lexicon/G2244' },
          { form: 'ἤδη γὰρ συνετέθειντο οἱ Ἰουδαῖοι ἵνα ἐάν τις αὐτὸν ὁμολογήσῃ χριστόν ἀποσυνάγωγος γένηται', sound: 'AY-day gar soo-ne-TE-thin-to hoy ee-oo-DAHEE-oy HEE-na e-AN tis ow-TON ho-mo-lo-GHAY-say khris-TON a-po-soo-NA-go-gos GHE-nay-tahee', gloss: 'for the Jews had already agreed that anyone who confessed him as Christ would be put out of the synagogue', note: 'ἵνα tells what they had agreed. It is not purpose. συνετέθειντο is the verb of that clause. ὁμολογήσῃ and γένηται are not the main verb.', href: '/lexicon/G4934' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is ἡλικίαν, and what is its function?', answer: 'Accusative, the object of ἔχει: he has age, he is of age.' },
      { prompt: 'What does ἐρωτήσατε tell the hearers to do?', answer: 'Ask him.' },
      { prompt: 'In verse 22, is the ἵνα clause a purpose of εἶπαν?', answer: 'No; it tells what the Jews had agreed.' },
    ],
  }
}

function oneThingIKnow(): CourseLesson {
  return {
    slug: 'one-thing-i-know',
    title: 'One thing I know',
    aim: 'Read the man\'s confession and notice ἓν οἶδα ὅτι, one thing I know, that.',
    practices: ['Read ἓν οἶδα ὅτι τυφλὸς ὢν ἄρτι βλέπω as \'One thing I know, that though I was blind, now I see.\'', 'Find δὸς δόξαν τῷ θεῷ and read it as the command \'Give glory to God.\''],
    passage: { reference: 'John 9:24–29', href: john9 },
    status: 'ready',
    notes: [
      {
        title: 'One thing I know',
        body: 'οἶδα is the main verb: I know. The ὅτι clause tells what he knows, and βλέπω stands inside it, not as the main verb. The reader’s English is One thing I do know, that though I was blind, now I see.',
      },
    ],
    steps: [
      {
        title: 'Give glory to God',
        body: 'They call the man a second time and tell him to give glory to God. Their own verdict follows inside ὅτι: this man is a sinner.',
        lines: [
          { form: 'Ἐφώνησαν οὖν τὸν ἄνθρωπον ἐκ δευτέρου ὃς ἦν τυφλὸς', sound: 'e-FO-nay-san oon ton AN-thro-pon ek dyoo-TE-roo HOS ayn too-FLOS', gloss: 'So for the second time they called the man who had been blind', note: 'Ἐφώνησαν, they called.', href: '/lexicon/G5455' },
          { form: 'δὸς δόξαν τῷ θεῷ', sound: 'DOS DOX-an to the-O', gloss: 'Give glory to God', note: 'τῷ θεῷ is dative.', href: '/lexicon/G2316' },
          { form: 'ἡμεῖς οἴδαμεν ὅτι οὗτος ὁ ἄνθρωπος ἁμαρτωλός ἐστιν', sound: 'hay-MICE OY-da-men HO-tee HOO-tos ho AN-thro-pos ha-mar-to-LOS ES-tin', gloss: 'We know that this man is a sinner', note: 'ἐστιν is inside ὅτι.', href: '/lexicon/G1492' },
        ],
      },
      {
        title: 'One thing I know',
        body: 'The man will not judge whether Jesus is a sinner. He holds to one thing: he was blind and now sees. οἶδα is his main verb; βλέπω is inside the ὅτι clause.',
        lines: [
          { form: 'εἰ ἁμαρτωλός ἐστιν οὐκ οἶδα', sound: 'ee ha-mar-to-LOS ES-tin ook OY-da', gloss: 'Whether he is a sinner I do not know', note: 'οὐκ οἶδα is the main verb, I do not know. ἐστιν is inside εἰ.', href: '/lexicon/G1492' },
          { form: 'ἓν οἶδα ὅτι τυφλὸς ὢν ἄρτι βλέπω', sound: 'HEN OY-da HO-tee too-FLOS ON AR-tee BLE-po', gloss: 'One thing I know, that though I was blind, now I see', note: 'βλέπω is inside ὅτι, not the main verb.', href: '/lexicon/G991' },
        ],
      },
      {
        title: 'We are disciples of Moses',
        body: 'They ask again how he was healed; he answers that he already told them. They revile him and claim Moses as their teacher. Their claim about God speaking to Moses is inside ὅτι.',
        lines: [
          { form: 'Ἀπεκρίθη αὐτοῖς εἶπον ὑμῖν ἤδη καὶ οὐκ ἠκούσατε', sound: 'a-pe-KREE-thay ow-TOICE EE-pon hoo-MIN AY-day kahee ook ay-KOO-sa-te', gloss: 'He answered them, I have told you already, and you would not listen', note: 'Ἀπεκρίθη, he answered.', href: '/lexicon/G611' },
          { form: 'σὺ μαθητὴς εἶ ἐκείνου ἡμεῖς δὲ τοῦ Μωϋσέως ἐσμὲν μαθηταί', sound: 'soo ma-thay-TACE ee e-KEE-noo hay-MICE de too mo-oo-SE-oce es-MEN ma-thay-TAHEE', gloss: 'You are his disciple, but we are disciples of Moses', note: 'εἶ and ἐσμὲν are the main verbs.', href: '/lexicon/G3101' },
          { form: 'ἡμεῖς οἴδαμεν ὅτι Μωϋσεῖ λελάληκεν ὁ θεός', sound: 'hay-MICE OY-da-men HO-tee mo-oo-SEE le-LA-lay-ken ho the-OS', gloss: 'We know that God has spoken to Moses', note: 'λελάληκεν is perfect, inside ὅτι.', href: '/lexicon/G2980' },
        ],
      },
    ],
    checks: [
      { prompt: 'In ἓν οἶδα ὅτι τυφλὸς ὢν ἄρτι βλέπω, which verb is the main verb?', answer: 'οἶδα, I know.' },
      { prompt: 'In ἓν οἶδα ὅτι τυφλὸς ὢν ἄρτι βλέπω, where does βλέπω stand?', answer: 'Inside ὅτι, the thing he knows. It is not the main verb. οἶδα is.' },
      { prompt: 'What tense is λελάληκεν, and where does it stand?', answer: 'Perfect, has spoken; it is inside the ὅτι clause.' },
    ],
  }
}

function ifHeWereNot(): CourseLesson {
  return {
    slug: 'if-he-were-not',
    title: 'If this man were not from God',
    aim: 'Read the man\'s argument and notice the imperfect pair εἰ μὴ ἦν ... οὐκ ἠδύνατο without ἄν.',
    practices: ['Read εἰ μὴ ἦν οὗτος παρὰ θεοῦ οὐκ ἠδύνατο ποιεῖν οὐδέν as \'If this man were not from God, he could do nothing.\'', 'Check that no ἄν appears in verse 33.'],
    passage: { reference: 'John 9:30–34', href: john9 },
    status: 'ready',
    notes: [
      {
        title: 'Imperfect without ἄν',
        body: 'Both ἦν and ἠδύνατο are imperfect. This sentence has no ἄν, so do not add one. ἦν stands inside εἰ; ἠδύνατο is the main verb of the result: he could do nothing.',
      },
    ],
    steps: [
      {
        title: 'An amazing thing',
        body: 'The man marvels that they do not know where Jesus is from, yet he opened his eyes. The ὅτι clause gives the content of what is amazing.',
        lines: [
          { form: 'ἐν τούτῳ γὰρ τὸ θαυμαστόν ἐστιν ὅτι ὑμεῖς οὐκ οἴδατε πόθεν ἐστίν', sound: 'en TOO-to gar to thow-ma-STON ES-tin HO-tee hoo-MICE ook OY-da-te PO-then es-TIN', gloss: 'Why, this is an amazing thing! You do not know where he comes from', note: 'ἐστιν is the main verb; the rest is inside ὅτι.', href: '/lexicon/G1492' },
          { form: 'καὶ ἤνοιξέν μου τοὺς ὀφθαλμούς', sound: 'kahee AY-noyx-en moo tooce o-fthal-MOOCE', gloss: 'and yet he opened my eyes', note: 'ἤνοιξεν, he opened.', href: '/lexicon/G455' },
        ],
      },
      {
        title: 'God listens to the godly',
        body: 'He reasons that God does not listen to sinners but to the one who worships him and does his will. The ἐάν clause is conditional, not the main clause.',
        lines: [
          { form: 'οἴδαμεν ὅτι ἁμαρτωλῶν ὁ θεὸς οὐκ ἀκούει', sound: 'OY-da-men HO-tee ha-mar-to-LON ho the-OS ook a-KOO-ee', gloss: 'We know that God does not listen to sinners', note: 'ἀκούει is inside ὅτι.', href: '/lexicon/G191' },
          { form: 'ἐάν τις θεοσεβὴς ᾖ καὶ τὸ θέλημα αὐτοῦ ποιῇ τούτου ἀκούει', sound: 'e-AN tis the-o-se-BACE AY kahee to THE-lay-ma ow-TOO poy-AY TOO-too a-KOO-ee', gloss: 'if anyone is a worshiper of God and does his will, God listens to him', note: 'ᾖ and ποιῇ are inside ἐάν; ἀκούει is the main verb.', href: '/lexicon/G1437' },
        ],
      },
      {
        title: 'He could do nothing',
        body: 'No one has ever heard of opening the eyes of a man born blind. So the man draws his conclusion: if this one were not from God, he could do nothing. Both verbs are imperfect, and there is no ἄν.',
        lines: [
          { form: 'ἐκ τοῦ αἰῶνος οὐκ ἠκούσθη ὅτι ἠνέῳξέν τις ὀφθαλμοὺς τυφλοῦ γεγεννημένου', sound: 'ek too ahee-O-nos ook ay-KOOS-thay HO-tee ay-NE-ox-en tis o-fthal-MOOCE too-FLOO ghe-ghen-nay-ME-noo', gloss: 'never has it been heard that anyone opened the eyes of a man born blind', note: 'ἠκούσθη is the main verb. ἠνέῳξεν is inside ὅτι, not the main verb.', href: '/lexicon/G191' },
          { form: 'εἰ μὴ ἦν οὗτος παρὰ θεοῦ οὐκ ἠδύνατο ποιεῖν οὐδέν', sound: 'ee may ayn HOO-tos pa-RA the-OO ook ay-DOO-na-to poy-IN oo-DEN', gloss: 'If this man were not from God, he could do nothing', note: 'ἦν and ἠδύνατο are imperfect; no ἄν.', href: '/lexicon/G1410' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense are ἦν and ἠδύνατο?', answer: 'Imperfect.' },
      { prompt: 'Does verse 33 contain ἄν?', answer: 'No; do not add one.' },
      { prompt: 'Which verb is the main verb of the result in verse 33?', answer: 'ἠδύνατο, he could.' },
    ],
  }
}

function doYouBelieve(): CourseLesson {
  return {
    slug: 'do-you-believe',
    title: 'Do you believe?',
    aim: 'Read the final dialogue and notice οὐκ ἂν with the imperfect, would not.',
    practices: ['Read εἰ τυφλοὶ ἦτε οὐκ ἂν εἴχετε ἁμαρτίαν as \'If you were blind, you would have no guilt.\'', 'Find σὺ πιστεύεις and read it as the question \'Do you believe?\''],
    passage: { reference: 'John 9:35–41', href: john9 },
    status: 'ready',
    notes: [
      {
        title: 'οὐκ ἂν with the imperfect',
        body: 'In εἰ τυφλοὶ ἦτε, οὐκ ἂν εἴχετε ἁμαρτίαν, the imperfect εἴχετε with ἄν gives would have. ἦτε stands inside εἰ, not as the main verb. The verse writes ἄν with a smooth breathing: ἂν.',
      },
    ],
    steps: [
      {
        title: 'Do you believe?',
        body: 'Jesus finds the man and asks, σὺ πιστεύεις, Do you believe in the Son of Man? The man asks who he is, with ἵνα πιστεύσω expressing purpose: that I may believe.',
        lines: [
          { form: 'εὑρὼν αὐτὸν εἶπεν σὺ πιστεύεις εἰς τὸν υἱὸν τοῦ ἀνθρώπου', sound: 'hyoo-RON ow-TON EE-pen soo pee-STYOO-ice ice ton hwee-ON too an-THRO-poo', gloss: 'having found him he said, Do you believe in the Son of Man?', note: 'πιστεύεις is the main verb of the question.', href: '/lexicon/G4100' },
          { form: 'καὶ τίς ἐστιν κύριε ἵνα πιστεύσω εἰς αὐτόν', sound: 'kahee tis ES-tin KOO-ree-e HEE-na pee-STYOO-so ice ow-TON', gloss: 'And who is he, sir, that I may believe in him?', note: 'ἵνα is purpose; πιστεύσω is not the main verb.', href: '/lexicon/G2443' },
        ],
      },
      {
        title: 'Lord, I believe',
        body: 'Jesus says the man has seen him and that the one speaking with him is he. The man answers, πιστεύω, I believe, and worships him.',
        lines: [
          { form: 'καὶ ἑώρακας αὐτόν καὶ ὁ λαλῶν μετὰ σοῦ ἐκεῖνός ἐστιν', sound: 'kahee he-O-ra-kas ow-TON kahee ho la-LON me-TA soo e-KEE-nos ES-tin', gloss: 'You have seen him, and it is he who is speaking to you', note: 'ἐστιν is the main verb.', href: '/lexicon/G2980' },
          { form: 'ὁ δὲ ἔφη πιστεύω κύριε καὶ προσεκύνησεν αὐτῷ', sound: 'ho de E-fay pee-STYOO-o KOO-ree-e kahee pro-se-KOO-nay-sen ow-TO', gloss: 'He said, Lord, I believe, and he worshiped him', note: 'προσεκύνησεν, he worshiped.', href: '/lexicon/G4352' },
        ],
      },
      {
        title: 'If you were blind',
        body: 'Jesus says he came for judgment, with ἵνα clauses of purpose: that those who do not see may see, and those who see may become blind. Some Pharisees ask if they too are blind. Jesus answers with an imperfect and ἄν: if you were blind, you would have no guilt.',
        lines: [
          { form: 'εἰς κρίμα ἐγὼ εἰς τὸν κόσμον τοῦτον ἦλθον ἵνα οἱ μὴ βλέποντες βλέπωσιν', sound: 'ice KREE-ma e-GO ice ton KOS-mon TOO-ton AYL-thon HEE-na hoy may BLE-pon-tes BLE-po-sin', gloss: 'For judgment I came into this world, that those who do not see may see', note: 'ἦλθον is the main verb; ἵνα is purpose.', href: '/lexicon/G2064' },
          { form: 'μὴ καὶ ἡμεῖς τυφλοί ἐσμεν', sound: 'may kahee hay-MICE too-FLOY ES-men', gloss: 'Are we also blind?', note: 'ἐσμεν is the main verb of the question.', href: '/lexicon/G5185' },
          { form: 'εἰ τυφλοὶ ἦτε οὐκ ἂν εἴχετε ἁμαρτίαν', sound: 'ee too-FLOY AY-te ook an EE-khe-te ha-mar-TEE-an', gloss: 'If you were blind, you would have no guilt', note: 'εἴχετε with ἄν gives would have; ἦτε is inside εἰ.', href: '/lexicon/G1487' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does οὐκ ἂν εἴχετε mean, and what tense is εἴχετε?', answer: 'You would not have; εἴχετε is imperfect.' },
      { prompt: 'In verse 36, is ἵνα πιστεύσω purpose or content?', answer: 'Purpose: that I may believe.' },
      { prompt: 'In verse 39, which verb is the main verb, and what does ἵνα introduce?', answer: 'ἦλθον, I came; ἵνα introduces purpose clauses.' },
    ],
  }
}

function theSheepHear(): CourseLesson {
  return {
    slug: 'the-sheep-hear',
    title: 'The sheep hear his voice',
    aim: 'Read John 10:1–6 and recognize ἀκούω with the genitive of the thing heard.',
    practices: ['Match each form of ἀκούω in 10:3–5 to its subject.', 'Find the main verb in 10:1 and in 10:5.'],
    passage: { reference: 'John 10:1–6', href: john10 },
    status: 'ready',
    notes: [
      {
        title: 'ἀκούω with the genitive',
        body: 'When ἀκούω names the thing heard, that thing stands in the genitive: τὰ πρόβατα τῆς φωνῆς αὐτοῦ ἀκούει, the sheep hear his voice. Here τῆς φωνῆς is genitive and ἀκούει is the main verb.',
      },
    ],
    steps: [
      {
        title: 'The one who does not enter',
        body: 'In 10:1 the main verb is ἐστὶν, is. The participles εἰσερχόμενος, entering, and ἀναβαίνων, climbing up, describe the man but do not carry the sentence. ἐκεῖνος points back to him: that one is a thief and a robber.',
        lines: [
          { form: 'Ἀμὴν ἀμὴν λέγω ὑμῖν', sound: 'a-MAYN a-MAYN LE-go hoo-MIN', gloss: 'Truly, truly, I say to you', href: '/lexicon/G3004' },
          { form: 'ὁ μὴ εἰσερχόμενος', sound: 'ho may ee-ser-KHO-me-nos', gloss: 'the one not entering', note: 'participle, not the main verb', href: '/lexicon/G1525' },
          { form: 'ἐκεῖνος κλέπτης ἐστὶν', sound: 'e-KEE-nos KLEP-tace es-TIN', gloss: 'that one is a thief', note: 'ἐστὶν is the main verb', href: '/lexicon/G2812' },
        ],
      },
      {
        title: 'The sheep hear his voice',
        body: 'In 10:3 the gatekeeper opens to him, and then the sheep hear his voice. The thing heard, τῆς φωνῆς, is genitive after ἀκούει. The same verb returns in 10:4 inside a ὅτι clause: ὅτι οἴδασιν τὴν φωνὴν αὐτοῦ, because they know his voice. There οἴδασιν is inside ὅτι, so it is not the main verb of the sentence.',
        lines: [
          { form: 'τὰ πρόβατα τῆς φωνῆς αὐτοῦ ἀκούει', sound: 'ta PRO-ba-ta tays fo-NACE ow-TOO a-KOO-ee', gloss: 'the sheep hear his voice', note: 'τῆς φωνῆς is genitive', href: '/lexicon/G5456' },
          { form: 'ὅτι οἴδασιν τὴν φωνὴν αὐτοῦ', sound: 'HO-tee OY-da-sin tayn fo-NAYN ow-TOO', gloss: 'because they know his voice', note: 'οἴδασιν is inside ὅτι', href: '/lexicon/G1492' },
        ],
      },
      {
        title: 'They will not follow',
        body: 'In 10:5 the strangers\' voice is unknown to the sheep, so they will not follow. οὐ μὴ ἀκολουθήσουσιν is a future: they will not follow. Do not read it as a subjunctive. The reason follows in a ὅτι clause: ὅτι οὐκ οἴδασιν, because they do not know.',
        lines: [
          { form: 'ἀλλοτρίῳ δὲ οὐ μὴ ἀκολουθήσουσιν', sound: 'al-lo-TREE-o de oo may a-ko-loo-THAY-soo-sin', gloss: 'but a stranger they will not follow', note: 'ἀκολουθήσουσιν is future, they will not follow. It is not a subjunctive. ἀλλοτρίῳ is dative, a stranger.', href: '/lexicon/G190' },
          { form: 'ὅτι οὐκ οἴδασιν', sound: 'HO-tee ook OY-da-sin', gloss: 'because they do not know', note: 'verb inside ὅτι', href: '/lexicon/G1492' },
        ],
      },
    ],
    checks: [
      { prompt: 'In τὰ πρόβατα τῆς φωνῆς αὐτοῦ ἀκούει, what case is τῆς φωνῆς and why?', answer: 'Genitive, because ἀκούω takes the genitive for the thing heard.' },
      { prompt: 'Is ἀκολουθήσουσιν in 10:5 a subjunctive?', answer: 'No. It is future: they will not follow.' },
      { prompt: 'In ἐκεῖνος κλέπτης ἐστὶν, which word is the main verb?', answer: 'ἐστίν, is. The one who does not enter is named by a participle, not by this verb.' },
    ],
  }
}

function iAmTheDoor(): CourseLesson {
  return {
    slug: 'i-am-the-door',
    title: 'I am the door',
    aim: 'Read John 10:7–10 and see σωθήσεται as the main verb after a verb inside ἐάν.',
    practices: ['Locate the main verb in 10:9 after the ἐάν clause.', 'Name the purpose of each ἵνα clause in 10:10.'],
    passage: { reference: 'John 10:7–10', href: john10 },
    status: 'ready',
    notes: [
      {
        title: 'The future after ἐάν',
        body: 'In δι᾽ ἐμοῦ ἐάν τις εἰσέλθῃ σωθήσεται, the verb εἰσέλθῃ sits inside ἐάν and is not the main verb. The main verb is σωθήσεται, he will be saved.',
      },
    ],
    steps: [
      {
        title: 'I am the door',
        body: 'In 10:7 Jesus speaks with a ὅτι clause: ὅτι ἐγώ εἰμι ἡ θύρα τῶν προβάτων, that I am the door of the sheep. The verb εἰμι is inside ὅτι, so it is not the main verb of the sentence. The main verb is λέγω, I say.',
        lines: [
          { form: 'ἀμὴν ἀμὴν λέγω ὑμῖν', sound: 'a-MAYN a-MAYN LE-go hoo-MIN', gloss: 'Truly, truly, I say to you', note: 'λέγω is the main verb', href: '/lexicon/G3004' },
          { form: 'ἐγώ εἰμι ἡ θύρα τῶν προβάτων', sound: 'e-GO ee-MEE hay THOO-ra ton pro-BA-ton', gloss: 'I am the door of the sheep', note: 'εἰμι is inside ὅτι', href: '/lexicon/G4263' },
        ],
      },
      {
        title: 'If anyone enters by me',
        body: 'In 10:9 the condition opens with ἐάν. The verb εἰσέλθῃ belongs to that condition. The main clause then gives the promise: σωθήσεται, he will be saved. Two more futures follow, εἰσελεύσεται and ἐξελεύσεται, he will go in and go out.',
        lines: [
          { form: 'ἐγώ εἰμι ἡ θύρα', sound: 'e-GO ee-MEE hay THOO-ra', gloss: 'I am the door', href: '/lexicon/G2374' },
          { form: 'ἐάν τις εἰσέλθῃ', sound: 'e-AN tis ee-SEL-thay', gloss: 'if anyone enters', note: 'verb inside ἐάν', href: '/lexicon/G1437' },
          { form: 'σωθήσεται', sound: 'so-THAY-se-tahee', gloss: 'he will be saved', note: 'main verb', href: '/lexicon/G4982' },
        ],
      },
      {
        title: 'Two purposes',
        body: 'In 10:10 both ἵνα clauses state purpose. The thief does not come except ἵνα κλέψῃ καὶ θύσῃ καὶ ἀπολέσῃ, to steal and kill and destroy. Jesus came ἵνα ζωὴν ἔχωσιν, that they may have life. The verbs inside ἵνα are not the main verbs; ἔρχεται and ἦλθον are.',
        lines: [
          { form: 'ὁ κλέπτης οὐκ ἔρχεται εἰ μὴ ἵνα κλέψῃ', sound: 'ho KLEP-tace ook ER-khe-tahee ee may HEE-na KLEPS-ay', gloss: 'the thief does not come except to steal', note: 'purpose ἵνα', href: '/lexicon/G2443' },
          { form: 'ἐγὼ ἦλθον ἵνα ζωὴν ἔχωσιν', sound: 'e-GO AYL-thon HEE-na dzo-AYN E-kho-sin', gloss: 'I came that they may have life', note: 'ἦλθον is the main verb', href: '/lexicon/G2064' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 10:9, which verb is the main verb, εἰσέλθῃ or σωθήσεται?', answer: 'σωθήσεται, he will be saved. εἰσέλθῃ is inside ἐάν.' },
      { prompt: 'Are the two ἵνα clauses in 10:10 purpose?', answer: 'Yes. The thief comes in order to steal. Jesus came that they may have life. The verbs inside ἵνα are not the main verbs.' },
      { prompt: 'In 10:7, is εἰμι the main verb of the sentence?', answer: 'No. It stands inside the ὅτι clause; λέγω is the main verb.' },
    ],
  }
}

function theGoodShepherd(): CourseLesson {
  return {
    slug: 'the-good-shepherd',
    title: 'The good shepherd',
    aim: 'Read John 10:11–18 and recognize ὑπέρ with the genitive meaning for.',
    practices: ['Find each ὑπέρ phrase and name its case.', 'Identify the main verb in 10:17 and in 10:18.'],
    passage: { reference: 'John 10:11–18', href: john10 },
    status: 'ready',
    notes: [
      {
        title: 'ὑπέρ with the genitive',
        body: 'ὑπέρ with the genitive means for, on behalf of: τὴν ψυχὴν αὐτοῦ τίθησιν ὑπὲρ τῶν προβάτων, he lays down his life for the sheep. τῶν προβάτων is genitive after ὑπέρ.',
      },
    ],
    steps: [
      {
        title: 'He lays down his life',
        body: 'In 10:11 the shepherd lays down his life for the sheep. The phrase ὑπὲρ τῶν προβάτων carries the genitive after ὑπέρ. The same phrase returns in 10:15, where Jesus compares his knowledge of the Father to his laying down his life for the sheep.',
        lines: [
          { form: 'ὁ ποιμὴν ὁ καλὸς τὴν ψυχὴν αὐτοῦ τίθησιν', sound: 'ho poy-MAYN ho ka-LOS tayn psoo-KHAYN ow-TOO TEE-thay-sin', gloss: 'the good shepherd lays down his life', href: '/lexicon/G5087' },
          { form: 'ὑπὲρ τῶν προβάτων', sound: 'hoo-PER ton pro-BA-ton', gloss: 'for the sheep', note: 'genitive after ὑπέρ', href: '/lexicon/G4263' },
        ],
      },
      {
        title: 'The hired hand',
        body: 'In 10:12 the hired hand sees the wolf coming and leaves the sheep. The participles ἐρχόμενον and ὢν describe, but the main verbs are θεωρεῖ, ἀφίησιν, and φεύγει. In 10:13 the reason is given with ὅτι: ὅτι μισθωτός ἐστιν, because he is a hired hand. ἐστιν there is inside ὅτι.',
        lines: [
          { form: 'θεωρεῖ τὸν λύκον ἐρχόμενον', sound: 'the-o-REE ton LOO-kon er-KHO-me-non', gloss: 'he sees the wolf coming', note: 'ἐρχόμενον is a participle', href: '/lexicon/G2064' },
          { form: 'ὅτι μισθωτός ἐστιν', sound: 'HO-tee mis-tho-TOS ES-tin', gloss: 'because he is a hired hand', note: 'ἐστιν is inside ὅτι', href: '/lexicon/G3411' },
        ],
      },
      {
        title: 'Authority to lay down and take up',
        body: 'In 10:17 the Father loves him because he lays down his life. The ὅτι clause gives the reason, and ἵνα πάλιν λάβω states purpose, that I may take it up again. In 10:18 ἐξουσίαν ἔχω is the main clause; θεῖναι and λαβεῖν are infinitives after it, to lay down and to take up.',
        lines: [
          { form: 'ὁ πατὴρ ἀγαπᾷ ὅτι ἐγὼ τίθημι τὴν ψυχήν μου', sound: 'ho pa-TAYR a-ga-PA HO-tee e-GO TEE-thay-mee tayn psoo-KHAYN moo', gloss: 'the Father loves, because I lay down my life', note: 'τίθημι is inside ὅτι, the reason, not the main verb. The word με, me, stands just before this line. The reader’s English is loves me, because.', href: '/lexicon/G5087' },
          { form: 'ἵνα πάλιν λάβω αὐτήν', sound: 'HEE-na PA-lin LA-bo ow-TAYN', gloss: 'that I may take it up again', note: 'purpose ἵνα', href: '/lexicon/G2443' },
          { form: 'ἐξουσίαν ἔχω θεῖναι αὐτὴν', sound: 'ex-oo-SEE-an E-kho THEE-nahee ow-TAYN', gloss: 'I have authority to lay it down', note: 'θεῖναι is an infinitive', href: '/lexicon/G5087' },
        ],
      },
    ],
    checks: [
      { prompt: 'In ὑπὲρ τῶν προβάτων, what case is τῶν προβάτων and what does the phrase mean?', answer: 'Genitive after ὑπέρ; it means for the sheep.' },
      { prompt: 'In 10:17, is τίθημι the main verb of ἀγαπᾷ?', answer: 'No. It stands inside the ὅτι clause that gives the reason.' },
      { prompt: 'In ἐξουσίαν ἔχω θεῖναι αὐτήν, what is θεῖναι?', answer: 'An infinitive, to lay it down. ἔχω is the main verb.' },
    ],
  }
}

function canADemonOpen(): CourseLesson {
  return {
    slug: 'can-a-demon-open',
    title: 'Can a demon open the eyes?',
    aim: 'Read John 10:19–21 and notice μή in a question that leans toward no.',
    practices: ['Find the main verb in the question of 10:21.', 'Say what μή adds to the question.'],
    passage: { reference: 'John 10:19–21', href: john10 },
    status: 'ready',
    notes: [
      {
        title: 'μή in a leaning question',
        body: 'In μὴ δαιμόνιον δύναται τυφλῶν ὀφθαλμοὺς ἀνοῖξαι the reader\'s English is an open question: Can a demon open the eyes of the blind? The particle μή leans toward no. Hold both: the question is asked, and it expects a negative answer.',
      },
    ],
    steps: [
      {
        title: 'A division over these words',
        body: 'In 10:19 a division arises among the Jews because of these words. The verb ἐγένετο is the main verb, and the reason is given with διά and the accusative: διὰ τοὺς λόγους τούτους, because of these words.',
        lines: [
          { form: 'Σχίσμα πάλιν ἐγένετο', sound: 'SKHIS-ma PA-lin e-GHE-ne-to', gloss: 'there was again a division', note: 'ἐγένετο is the main verb', href: '/lexicon/G1096' },
          { form: 'διὰ τοὺς λόγους τούτους', sound: 'dee-A tooce LO-gooce TOO-tooce', gloss: 'because of these words', note: 'accusative after διά', href: '/lexicon/G3778' },
        ],
      },
      {
        title: 'He has a demon',
        body: 'In 10:20 many say he has a demon and is insane. The question τί αὐτοῦ ἀκούετε, why do you listen to him, uses the accusative αὐτοῦ with ἀκούετε here. The charge is blunt, and the crowd is split.',
        lines: [
          { form: 'δαιμόνιον ἔχει καὶ μαίνεται', sound: 'dahee-MO-nee-on E-khee kahee MAHEE-ne-tahee', gloss: 'he has a demon and is insane', href: '/lexicon/G3105' },
          { form: 'τί αὐτοῦ ἀκούετε', sound: 'tee ow-TOO a-KOO-e-te', gloss: 'why do you listen to him', href: '/lexicon/G191' },
        ],
      },
      {
        title: 'Can a demon open eyes?',
        body: 'In 10:21 others defend him: these are not the words of one oppressed by a demon. Then comes the question. δύναται is the main verb, can. ἀνοῖξαι is the infinitive, to open, not the main verb. τυφλῶν is genitive, of the blind.',
        lines: [
          { form: 'ταῦτα τὰ ῥήματα οὐκ ἔστιν δαιμονιζομένου', sound: 'TOW-ta ta HRAY-ma-ta ook ES-tin dahee-mo-nee-dzo-ME-noo', gloss: 'these are not the words of one oppressed by a demon', href: '/lexicon/G1139' },
          { form: 'μὴ δαιμόνιον δύναται', sound: 'may dahee-MO-nee-on DOO-na-tahee', gloss: 'can a demon', note: 'μή leans toward no', href: '/lexicon/G1410' },
          { form: 'τυφλῶν ὀφθαλμοὺς ἀνοῖξαι', sound: 'too-FLON o-fthal-MOOCE a-NOYX-ahee', gloss: 'open the eyes of the blind', note: 'ἀνοῖξαι is an infinitive', href: '/lexicon/G455' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does μή add to the question in 10:21?', answer: 'It leans toward a no, though the English reads as an open question: Can a demon open the eyes of the blind?' },
      { prompt: 'Which word is the main verb in the question of 10:21?', answer: 'δύναται, can. ἀνοῖξαι is an infinitive.' },
      { prompt: 'What case is τυφλῶν?', answer: 'Genitive: of the blind.' },
    ],
  }
}

function iAndTheFather(): CourseLesson {
  return {
    slug: 'i-and-the-father',
    title: 'I and the Father are one',
    aim: 'Read John 10:22–30 and see neuter ἕν with the plural ἐσμεν.',
    practices: ['Explain why ἐσμεν is plural though ἕν is singular.', 'Find the main verb in 10:27 and the subjunctive in 10:28.'],
    passage: { reference: 'John 10:22–30', href: john10 },
    status: 'ready',
    notes: [
      {
        title: 'Neuter ἕν with a plural verb',
        body: 'In ἐγὼ καὶ ὁ πατὴρ ἕν ἐσμεν, I and the Father are one, ἕν is neuter singular, one thing. The verb ἐσμεν is plural because the subject is two persons.',
      },
    ],
    steps: [
      {
        title: 'The feast and the question',
        body: 'In 10:22–23 the setting is given: the Feast of Dedication in Jerusalem, winter, and Jesus walking in the colonnade of Solomon. Then the Jews surround him and ask how long he will keep them in suspense. The condition εἰ σὺ εἶ ὁ χριστός is followed by the command εἰπὲ ἡμῖν, tell us.',
        lines: [
          { form: 'χειμὼν ἦν', sound: 'khee-MON ayn', gloss: 'it was winter', href: '/lexicon/G5494' },
          { form: 'εἰ σὺ εἶ ὁ χριστός', sound: 'ee soo ee ho khris-TOS', gloss: 'if you are the Christ', note: 'εἶ is inside εἰ', href: '/lexicon/G1487' },
          { form: 'εἰπὲ ἡμῖν παρρησίᾳ', sound: 'ee-PE hay-MIN par-ray-SEE-a', gloss: 'tell us plainly', href: '/lexicon/G2036' },
        ],
      },
      {
        title: 'My sheep hear my voice',
        body: 'In 10:26 ἐστὲ stands inside ὅτι: ὅτι οὐκ ἐστὲ ἐκ τῶν προβάτων, because you are not among my sheep. In 10:27 the sheep hear his voice. τῆς φωνῆς μου is genitive with ἀκούουσιν, and ἀκούουσιν is the main verb.',
        lines: [
          { form: 'ὅτι οὐκ ἐστὲ ἐκ τῶν προβάτων', sound: 'HO-tee ook es-TE ek ton pro-BA-ton', gloss: 'because you are not of the sheep', note: 'ἐστὲ is inside ὅτι, not the main verb. The next word is τῶν ἐμῶν, my. The reader’s English is you are not among my sheep.', href: '/lexicon/G4263' },
          { form: 'τὰ πρόβατα τὰ ἐμὰ τῆς φωνῆς μου ἀκούουσιν', sound: 'ta PRO-ba-ta ta e-MA tays fo-NACE moo a-KOO-oo-sin', gloss: 'my sheep hear my voice', note: 'genitive with ἀκούουσιν', href: '/lexicon/G191' },
        ],
      },
      {
        title: 'They will never perish',
        body: 'In 10:28 Jesus gives eternal life, and οὐ μὴ ἀπόλωνται is a subjunctive after οὐ μή: they will never perish. The next clause promises that no one will snatch them from his hand. In 10:30 the saying is short: ἐγὼ καὶ ὁ πατὴρ ἕν ἐσμεν.',
        lines: [
          { form: 'οὐ μὴ ἀπόλωνται εἰς τὸν αἰῶνα', sound: 'oo may a-PO-lon-tahee ice ton ahee-O-na', gloss: 'they will never perish', note: 'subjunctive after οὐ μή', href: '/lexicon/G622' },
          { form: 'ἐγὼ καὶ ὁ πατὴρ ἕν ἐσμεν', sound: 'e-GO kahee ho pa-TAYR HEN ES-men', gloss: 'I and the Father are one', note: 'neuter ἕν, plural ἐσμεν', href: '/lexicon/G1520' },
        ],
      },
    ],
    checks: [
      { prompt: 'Why is ἐσμεν plural when ἕν is singular?', answer: 'ἕν is neuter singular, one thing; the subject is two persons, so the verb is plural.' },
      { prompt: 'In 10:27, what case is τῆς φωνῆς μου and what is the main verb?', answer: 'Genitive with ἀκούουσιν; ἀκούουσιν is the main verb.' },
      { prompt: 'What is οὐ μὴ ἀπόλωνται in 10:28?', answer: 'A subjunctive after οὐ μή: they will never perish.' },
    ],
  }
}

function believeTheWorks(): CourseLesson {
  return {
    slug: 'believe-the-works',
    title: 'Believe the works',
    aim: 'Read John 10:31–42 and recognize the dative with πιστεύω for the thing believed.',
    practices: ['Distinguish the dative of person from the dative of thing with πιστεύω.', 'Find the main verb in 10:31 and in 10:34.'],
    passage: { reference: 'John 10:31–42', href: john10 },
    status: 'ready',
    notes: [
      {
        title: 'πιστεύω with the dative',
        body: 'πιστεύω can take a dative for what is believed: τοῖς ἔργοις πιστεύετε, believe the works. The dative of person also occurs: μὴ πιστεύετέ μοι, do not believe me.',
      },
    ],
    steps: [
      {
        title: 'They pick up stones',
        body: 'In 10:31 the Jews pick up stones. The purpose is given with ἵνα λιθάσωσιν, in order to stone him. ἐβάστασαν is the main verb; λιθάσωσιν is not. Jesus answers that he has shown many good works from the Father.',
        lines: [
          { form: 'Ἐβάστασαν πάλιν λίθους οἱ Ἰουδαῖοι', sound: 'e-BA-sta-san PA-lin LEE-thooce hoy ee-oo-DAHEE-oy', gloss: 'the Jews picked up stones again', note: 'ἐβάστασαν is the main verb', href: '/lexicon/G941' },
          { form: 'ἵνα λιθάσωσιν αὐτόν', sound: 'HEE-na lee-THA-so-sin ow-TON', gloss: 'in order to stone him', note: 'purpose ἵνα', href: '/lexicon/G2443' },
        ],
      },
      {
        title: 'Is it not written?',
        body: 'In 10:33 the charge is stated with ὅτι: ὅτι σὺ ἄνθρωπος ὢν ποιεῖς σεαυτὸν θεόν, because you, being a man, make yourself God. ποιεῖς is inside ὅτι, not the main verb of λιθάζομεν. In 10:34 Jesus asks, οὐκ ἔστιν γεγραμμένον, is it not written? ἔστιν is the main verb, and γεγραμμένον is a perfect participle, written.',
        lines: [
          { form: 'ὅτι σὺ ἄνθρωπος ὢν ποιεῖς σεαυτὸν θεόν', sound: 'HO-tee soo AN-thro-pos ON poy-ICE se-ow-TON the-ON', gloss: 'because you, being a man, make yourself God', note: 'ποιεῖς is inside ὅτι', href: '/lexicon/G4160' },
          { form: 'οὐκ ἔστιν γεγραμμένον', sound: 'ook ES-tin ghe-gram-ME-non', gloss: 'is it not written', note: 'ἔστιν is the main verb', href: '/lexicon/G1125' },
        ],
      },
      {
        title: 'Believe the works',
        body: 'In 10:37 the command is μὴ πιστεύετέ μοι, do not believe me, with the dative of person. In 10:38 the command shifts to the works: τοῖς ἔργοις πιστεύετε, believe the works, with the dative of thing. The ἵνα γνῶτε καὶ γινώσκητε clause states purpose, that you may know and understand; those verbs are not the main verb.',
        lines: [
          { form: 'μὴ πιστεύετέ μοι', sound: 'may pee-STYOO-e-te moy', gloss: 'do not believe me', note: 'dative of person', href: '/lexicon/G4100' },
          { form: 'τοῖς ἔργοις πιστεύετε', sound: 'toice ER-goice pee-STYOO-e-te', gloss: 'believe the works', note: 'dative of thing', href: '/lexicon/G4100' },
          { form: 'ἵνα γνῶτε καὶ γινώσκητε', sound: 'HEE-na GNO-te kahee ghee-NO-skay-te', gloss: 'that you may know and understand', note: 'purpose ἵνα', href: '/lexicon/G2443' },
        ],
      },
    ],
    checks: [
      { prompt: 'In τοῖς ἔργοις πιστεύετε, what case is τοῖς ἔργοις and what does the phrase mean?', answer: 'Dative of the thing believed; it means believe the works.' },
      { prompt: 'In 10:31, which verb is the main verb, ἐβάστασαν or λιθάσωσιν?', answer: 'ἐβάστασαν. λιθάσωσιν is inside the purpose ἵνα.' },
      { prompt: 'In 10:34, what is γεγραμμένον and what is the main verb?', answer: 'γεγραμμένον is a perfect participle, written; ἔστιν is the main verb.' },
    ],
  }
}

function notUntoDeath(): CourseLesson {
  return {
    slug: 'not-unto-death',
    title: 'This illness does not lead to death',
    aim: 'Read John 11:1–6 and learn that πρός with the accusative means toward, so that πρὸς θάνατον is not toward death, that is, does not lead to death.',
    practices: ['Say aloud: αὕτη ἡ ἀσθένεια οὐκ ἔστιν πρὸς θάνατον, and give the sense does not lead to death.', 'Find the main verb of 11:3 and of 11:6 before you translate either verse.'],
    passage: { reference: 'John 11:1–6', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'πρός with the accusative: toward',
        body: 'πρός takes the accusative and means toward, in the direction of. So αὕτη ἡ ἀσθένεια οὐκ ἔστιν πρὸς θάνατον is literally this illness is not toward death; the reader\'s English is does not lead to death. θάνατον is accusative, and ἔστιν is the main verb of the sentence.',
      },
    ],
    steps: [
      {
        title: 'The sisters send',
        body: 'In 11:3 the sisters send word to Jesus. The main verb is ἀπέστειλαν, they sent. The words ὃν φιλεῖς are a relative clause, he whom you love, so φιλεῖς is not the main verb. The message itself is ἀσθενεῖ, he is ill.',
        lines: [
          { form: 'ἀπέστειλαν οὖν αἱ ἀδελφαὶ πρὸς αὐτὸν', sound: 'a-PE-stee-lan oon hahee a-del-FAHEE pros ow-TON', gloss: 'so the sisters sent to him', note: 'πρός with the accusative: toward him', href: '/lexicon/G649' },
          { form: 'ὃν φιλεῖς', sound: 'HON fee-LICE', gloss: 'he whom you love', note: 'relative clause; φιλεῖς is not the main verb', href: '/lexicon/G5368' },
          { form: 'ἀσθενεῖ', sound: 'as-the-NEE', gloss: 'he is ill', note: 'the main verb of the message', href: '/lexicon/G770' },
        ],
      },
      {
        title: 'Not toward death',
        body: 'Jesus hears and answers. The main verb is ἔστιν, is. The phrase πρὸς θάνατον is toward death, which the reader\'s English gives as leads to death. The purpose clause ἵνα δοξασθῇ states why: so that the Son of God may be glorified. δοξασθῇ is inside ἵνα and is not the main verb.',
        lines: [
          { form: 'αὕτη ἡ ἀσθένεια οὐκ ἔστιν πρὸς θάνατον', sound: 'HOW-tay hay as-THE-nee-a ook ES-tin pros THA-na-ton', gloss: 'this illness is not toward death', note: 'θάνατον is accusative after πρός', href: '/lexicon/G2288' },
          { form: 'ἵνα δοξασθῇ ὁ υἱὸς τοῦ θεοῦ', sound: 'HEE-na dox-as-THAY ho hwee-OS too the-OO', gloss: 'so that the Son of God may be glorified', note: 'purpose; δοξασθῇ is not the main verb', href: '/lexicon/G1392' },
        ],
      },
      {
        title: 'He stayed',
        body: 'In 11:6 the main verb is ἔμεινεν, he stayed. The words ἐν ᾧ ἦν τόπῳ mean in the place where he was; ἦν is inside the relative clause and is not the main verb. The opening ὡς ἤκουσεν sets the time, when he heard.',
        lines: [
          { form: 'ὡς οὖν ἤκουσεν', sound: 'hos oon AY-koo-sen', gloss: 'so when he heard', note: 'ὡς clause of time', href: '/lexicon/G5613' },
          { form: 'ἐν ᾧ ἦν τόπῳ', sound: 'en HO ayn TO-po', gloss: 'in the place where he was', note: 'ἦν is inside the relative clause', href: '/lexicon/G5117' },
          { form: 'ἔμεινεν', sound: 'E-mee-nen', gloss: 'he stayed', note: 'the main verb', href: '/lexicon/G3306' },
        ],
      },
    ],
    checks: [
      { prompt: 'What case is θάνατον in πρὸς θάνατον, and what does the phrase mean?', answer: 'Accusative after πρός. πρὸς θάνατον is toward death. With οὐκ ἔστιν, the reader’s English is does not lead to death.' },
      { prompt: 'In 11:3, which word is the main verb, φιλεῖς or ἀσθενεῖ?', answer: 'ἀσθενεῖ, he is ill. φιλεῖς sits inside the relative clause ὃν φιλεῖς.' },
      { prompt: 'In 11:6, is ἦν the main verb of the sentence?', answer: 'No. It is inside ἐν ᾧ ... τόπῳ; the main verb is ἔμεινεν, he stayed.' },
    ],
  }
}

function letUsGoAgain(): CourseLesson {
  return {
    slug: 'let-us-go-again',
    title: 'Let us go again',
    aim: 'Read John 11:7–10 and learn the subjunctive ἄγωμεν used as an appeal: let us go.',
    practices: ['Say ἄγωμεν εἰς τὴν Ἰουδαίαν πάλιν and give the sense let us go to Judea again.', 'In 11:9, name the main verb and the verb that sits inside ἐάν.'],
    passage: { reference: 'John 11:7–10', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'ἄγωμεν: let us go',
        body: 'The subjunctive ἄγωμεν is a call to the group: let us go. It does not state that they already go; it urges the step. So ἄγωμεν εἰς τὴν Ἰουδαίαν πάλιν is let us go to Judea again.',
      },
    ],
    steps: [
      {
        title: 'The call',
        body: 'After the opening ἔπειτα μετὰ τοῦτο, then after this, Jesus speaks. The verb λέγει is present, he says, though the reader\'s English has he said. The words ἄγωμεν εἰς τὴν Ἰουδαίαν πάλιν are the call itself: let us go to Judea again.',
        lines: [
          { form: 'λέγει τοῖς μαθηταῖς', sound: 'LE-ghee toice ma-thay-TAHEECE', gloss: 'he says to the disciples', note: 'present λέγει; English he said', href: '/lexicon/G3004' },
          { form: 'ἄγωμεν εἰς τὴν Ἰουδαίαν πάλιν', sound: 'A-go-men ice tayn ee-oo-DAHEE-an PA-lin', gloss: 'let us go to Judea again', note: 'subjunctive used as a call to the group', href: '/lexicon/G71' },
        ],
      },
      {
        title: 'The objection',
        body: 'The disciples answer with a question. They recall that the Jews were just now seeking to stone him: ἐζήτουν σε λιθάσαι. Then they ask, are you going there again? The verb ὑπάγεις, you are going, carries the question.',
        lines: [
          { form: 'νῦν ἐζήτουν σε λιθάσαι', sound: 'noon e-DZAY-toon se lee-THA-sahee', gloss: 'just now they were seeking to stone you', note: 'the charge they remember', href: '/lexicon/G3034' },
          { form: 'πάλιν ὑπάγεις ἐκεῖ', sound: 'PA-lin hoo-PA-ghice e-KEE', gloss: 'are you going there again', note: 'ὑπάγεις carries the question', href: '/lexicon/G5217' },
        ],
      },
      {
        title: 'Walking in the day',
        body: 'Jesus answers with a question about the twelve hours of the day. In 11:9 the main verb is προσκόπτει, he does not stumble. The verb περιπατῇ is inside ἐάν, if anyone walks, and is not the main verb. The ὅτι clause gives the reason: he sees the light of this world.',
        lines: [
          { form: 'ἐάν τις περιπατῇ ἐν τῇ ἡμέρᾳ', sound: 'e-AN tis pe-ree-pa-TAY en tay hay-ME-ra', gloss: 'if anyone walks in the day', note: 'περιπατῇ is inside ἐάν', href: '/lexicon/G1437' },
          { form: 'οὐ προσκόπτει', sound: 'oo pro-SKOP-tee', gloss: 'he does not stumble', note: 'the main verb', href: '/lexicon/G4350' },
          { form: 'ὅτι τὸ φῶς τοῦ κόσμου τούτου βλέπει', sound: 'HO-tee to FOS too KOS-moo TOO-too BLE-pee', gloss: 'because he sees the light of this world', note: 'ὅτι gives the reason', href: '/lexicon/G991' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἄγωμεν mean, and is it a statement that they go?', answer: 'Let us go. It is a call to the group, not a statement that they already go.' },
      { prompt: 'In 11:9, which verb is the main verb, περιπατῇ or προσκόπτει?', answer: 'προσκόπτει, he does not stumble. περιπατῇ is inside ἐάν.' },
      { prompt: 'In 11:7, what is the sense of λέγει, and how does the reader\'s English render it?', answer: 'It is present, he says; the English reads he said.' },
    ],
  }
}

function heHadSpoken(): CourseLesson {
  return {
    slug: 'he-had-spoken',
    title: 'He had spoken of his death',
    aim: 'Read John 11:11–16 and learn the pluperfect εἰρήκει, he had spoken.',
    practices: ['Say εἰρήκει δὲ ὁ Ἰησοῦς περὶ τοῦ θανάτου αὐτοῦ and give the sense Jesus had spoken of his death.', 'In 11:11 and 11:16, point to the ἵνα clause and name the main verb of each sentence.'],
    passage: { reference: 'John 11:11–16', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'The pluperfect εἰρήκει: he had spoken',
        body: 'The pluperfect εἰρήκει means he had spoken, an action already complete before the next event. So εἰρήκει δὲ ὁ Ἰησοῦς περὶ τοῦ θανάτου αὐτοῦ is Jesus had spoken of his death. The disciples, however, took his words about sleep in a literal way.',
      },
    ],
    steps: [
      {
        title: 'Our friend has fallen asleep',
        body: 'Jesus tells them that Lazarus has fallen asleep. The perfect κεκοίμηται means has fallen asleep. The main verb is πορεύομαι, I go. The purpose clause ἵνα ἐξυπνίσω αὐτόν means that I may awaken him; ἐξυπνίσω is not the main verb.',
        lines: [
          { form: 'Λάζαρος ὁ φίλος ἡμῶν κεκοίμηται', sound: 'LA-dza-ros ho FEE-los hay-MON ke-KOY-may-tahee', gloss: 'our friend Lazarus has fallen asleep', note: 'perfect κεκοίμηται', href: '/lexicon/G2837' },
          { form: 'πορεύομαι ἵνα ἐξυπνίσω αὐτόν', sound: 'po-RYOO-o-mahee HEE-na ex-oo-PNEE-so ow-TON', gloss: 'I go that I may awaken him', note: 'πορεύομαι is the main verb; ἵνα is purpose', href: '/lexicon/G4198' },
        ],
      },
      {
        title: 'They misunderstood',
        body: 'The disciples take sleep as a good sign: if he has fallen asleep, he will recover. Then the narrator explains. The pluperfect εἰρήκει means Jesus had spoken, and the object is περὶ τοῦ θανάτου αὐτοῦ, of his death. The disciples thought he meant rest in sleep.',
        lines: [
          { form: 'εἰρήκει δὲ ὁ Ἰησοῦς περὶ τοῦ θανάτου αὐτοῦ', sound: 'ee-RAY-kee de ho ee-ay-SOOS pe-REE too tha-NA-too ow-TOO', gloss: 'but Jesus had spoken of his death', note: 'pluperfect εἰρήκει', href: '/lexicon/G2036' },
          { form: 'ἐκεῖνοι δὲ ἔδοξαν', sound: 'e-KEE-noy de E-dox-an', gloss: 'but they thought', note: 'their mistaken reading', href: '/lexicon/G1380' },
          { form: 'περὶ τῆς κοιμήσεως τοῦ ὕπνου λέγει', sound: 'pe-REE tays koy-MAY-se-oce too HOO-pnoo LE-ghee', gloss: 'he means rest in sleep', note: 'λέγει is present, and it stands inside the ὅτι of ἔδοξαν, they thought. It is not the main verb.', href: '/lexicon/G3004' },
        ],
      },
      {
        title: 'Plainly, and Thomas',
        body: 'Jesus then says plainly, Λάζαρος ἀπέθανεν, Lazarus has died. In 11:15 the Greek order is χαίρω δι᾽ ὑμᾶς ἵνα πιστεύσητε ὅτι οὐκ ἤμην ἐκεῖ: I rejoice for your sake, that you may believe that I was not there. The English rearranges this to I am glad that I was not there, so that you may believe. The ἵνα is purpose; the ὅτι clause is the content of πιστεύσητε. In 11:16 Thomas says ἄγωμεν, let us go, and the purpose clause ἵνα ἀποθάνωμεν means that we may die with him; ἀποθάνωμεν is not the main verb.',
        lines: [
          { form: 'χαίρω δι᾽ ὑμᾶς ἵνα πιστεύσητε', sound: 'KHAHEE-ro dee hoo-MAS HEE-na pee-STYOO-say-te', gloss: 'I rejoice for your sake, that you may believe', note: 'ἵνα is purpose', href: '/lexicon/G2443' },
          { form: 'ὅτι οὐκ ἤμην ἐκεῖ', sound: 'HO-tee ook AY-mayn e-KEE', gloss: 'that I was not there', note: 'This ὅτι is the content of πιστεύσητε, that I was not there. It is not the object of χαίρω. The reader’s English puts that I was not there with I am glad.', href: '/lexicon/G1563' },
          { form: 'ἄγωμεν καὶ ἡμεῖς ἵνα ἀποθάνωμεν μετ᾽ αὐτοῦ', sound: 'A-go-men kahee hay-MICE HEE-na a-po-THA-no-men met ow-TOO', gloss: 'let us also go that we may die with him', note: 'ἄγωμεν is the main verb; ἵνα is purpose', href: '/lexicon/G71' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does εἰρήκει mean, and what tense is it?', answer: 'He had spoken; it is pluperfect.' },
      { prompt: 'In 11:15, what is the purpose clause, and what is the content clause?', answer: 'ἵνα πιστεύσητε is purpose, that you may believe. ὅτι οὐκ ἤμην ἐκεῖ is what they are to believe, that I was not there. The reader’s English puts that I was not there with I am glad.' },
      { prompt: 'In 11:16, which word is the main verb, ἄγωμεν or ἀποθάνωμεν?', answer: 'ἄγωμεν, let us go. ἀποθάνωμεν is inside the purpose clause ἵνα ἀποθάνωμεν.' },
    ],
  }
}

function fourDays(): CourseLesson {
  return {
    slug: 'four-days',
    title: 'Four days in the tomb',
    aim: 'Read John 11:17–20 and learn the accusative of extent, how long: τέσσαρας ἡμέρας, four days.',
    practices: ['Say τέσσαρας ἤδη ἡμέρας ἔχοντα and give the sense already four days.', 'In 11:20, name the verb of the ὡς clause and the main verb that follows.'],
    passage: { reference: 'John 11:17–20', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'The accusative for how long',
        body: 'The accusative can measure how long something lasts. So τέσσαρας ἤδη ἡμέρας ἔχοντα is having already four days, that is, already four days in the tomb. The main verb of the sentence is εὗρεν, he found; ἔχοντα is a participle, having.',
      },
    ],
    steps: [
      {
        title: 'He found him',
        body: 'When Jesus arrives, the main verb is εὗρεν, he found. The participle ἐλθών, having come, sets the scene. The phrase τέσσαρας ἤδη ἡμέρας ἔχοντα tells how long Lazarus had been there: already four days.',
        lines: [
          { form: 'ἐλθὼν οὖν ὁ Ἰησοῦς εὗρεν αὐτὸν', sound: 'el-THON oon ho ee-ay-SOOS HYOO-ren ow-TON', gloss: 'so Jesus, having come, found him', note: 'εὗρεν is the main verb', href: '/lexicon/G2147' },
          { form: 'τέσσαρας ἤδη ἡμέρας ἔχοντα', sound: 'TES-sa-ras AY-day hay-ME-ras E-khon-ta', gloss: 'having already four days', note: 'ἡμέρας is accusative, how long. ἔχοντα is a participle, not the main verb. The next words are ἐν τῷ μνημείῳ, in the tomb.', href: '/lexicon/G2192' },
        ],
      },
      {
        title: 'Near Jerusalem',
        body: 'The narrator notes that Bethany was near Jerusalem, about fifteen stadia away. The verb ἦν, was, carries the sentence. This detail explains the crowd that comes next.',
        lines: [
          { form: 'ἦν δὲ ἡ Βηθανία ἐγγὺς τῶν Ἱεροσολύμων', sound: 'ayn de hay bay-tha-NEE-a eng-GOOS ton hee-e-ro-so-LOO-mon', gloss: 'Bethany was near Jerusalem', note: 'ἦν is the main verb', href: '/lexicon/G2414' },
          { form: 'ὡς ἀπὸ σταδίων δεκαπέντε', sound: 'hos a-PO sta-DEE-on de-ka-PEN-te', gloss: 'about fifteen stadia', note: 'The Greek counts fifteen stadia. The reader’s English is about two miles off.', href: '/lexicon/G1178' },
        ],
      },
      {
        title: 'Martha goes out',
        body: 'Many Jews had come to console the sisters. The main verb is ἐληλύθεισαν, they had come. The purpose clause ἵνα παραμυθήσωνται αὐτάς means to console them; παραμυθήσωνται is not the main verb. In 11:20, ὡς ἤκουσεν is when she heard, and the main verb of the result is ὑπήντησεν, she met him. The verb ἔρχεται is inside ὅτι.',
        lines: [
          { form: 'ἐληλύθεισαν πρὸς τὴν Μάρθαν καὶ Μαριὰμ', sound: 'e-lay-LOO-thee-san pros tayn MAR-than kahee ma-ree-AM', gloss: 'they had come to Martha and Mary', note: 'ἐληλύθεισαν is pluperfect, they had come, the same tense as εἰρήκει. It is the main verb of this clause.', href: '/lexicon/G2064' },
          { form: 'ἵνα παραμυθήσωνται αὐτὰς', sound: 'HEE-na pa-ra-moo-THAY-son-tahee ow-TAS', gloss: 'to console them', note: 'purpose; not the main verb', href: '/lexicon/G3888' },
          { form: 'ὡς ἤκουσεν ὅτι Ἰησοῦς ἔρχεται ὑπήντησεν αὐτῷ', sound: 'hos AY-koo-sen HO-tee ee-ay-SOOS ER-khe-tahee hoo-PAYN-tay-sen ow-TO', gloss: 'when she heard that Jesus was coming, she met him', note: 'ἔρχεται is inside ὅτι; ὑπήντησεν is the main verb', href: '/lexicon/G2064' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does τέσσαρας ἤδη ἡμέρας ἔχοντα mean, and what case is ἡμέρας?', answer: 'Having already four days, that is, already four days in the tomb; ἡμέρας is accusative of extent.' },
      { prompt: 'In 11:17, which word is the main verb, εὗρεν or ἔχοντα?', answer: 'εὗρεν, he found. ἔχοντα is a participle.' },
      { prompt: 'In 11:20, which verb belongs to the ὡς clause, and which is the main verb of the result?', answer: 'ἤκουσεν belongs to the ὡς clause, when she heard; ὑπήντησεν, she met, is the main verb of the result.' },
    ],
  }
}

function iAmTheResurrection(): CourseLesson {
  return {
    slug: 'i-am-the-resurrection',
    title: 'I am the resurrection',
    aim: 'Read John 11:21–27 and learn κἄν with the subjunctive, even if.',
    practices: ['Say ὁ πιστεύων εἰς ἐμὲ κἂν ἀποθάνῃ ζήσεται and give the sense the one who believes in me, even if he dies, will live.', 'In 11:25, name the main verb of the claim and the verb inside κἄν.'],
    passage: { reference: 'John 11:21–27', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'κἄν with the subjunctive: even if',
        body: 'κἄν with the subjunctive concedes a case: even if. So ὁ πιστεύων εἰς ἐμὲ κἂν ἀποθάνῃ ζήσεται is the one who believes in me, even if he dies, will live. ἀποθάνῃ is inside κἄν and is not the main verb; ζήσεται, will live, is future and is the main verb of the claim.',
      },
    ],
    steps: [
      {
        title: 'If you had been here',
        body: 'Martha greets Jesus with a regret. The words εἰ ἦς ὧδε set the condition, if you had been here; ἦς is inside εἰ. The result is οὐκ ἂν ἀπέθανεν, he would not have died, where ἀπέθανεν with ἄν is the main verb of the result. She then adds that even now she knows God will give whatever Jesus asks.',
        lines: [
          { form: 'κύριε εἰ ἦς ὧδε', sound: 'KOO-ree-e ee AYS HO-de', gloss: 'Lord, if you had been here', note: 'ἦς is inside εἰ', href: '/lexicon/G1487' },
          { form: 'οὐκ ἂν ἀπέθανεν ὁ ἀδελφός μου', sound: 'ook an a-PE-tha-nen ho a-del-FOS moo', gloss: 'my brother would not have died', note: 'ἀπέθανεν with ἄν is the main verb of the result', href: '/lexicon/G599' },
        ],
      },
      {
        title: 'I am the resurrection',
        body: 'Jesus answers, ἐγώ εἰμι ἡ ἀνάστασις καὶ ἡ ζωή, I am the resurrection and the life. Here εἰμί is the main verb. He then makes the claim with κἄν: even if he dies, he will live. The verb ἀποθάνῃ is inside κἄν; ζήσεται, will live, is the main verb. In 11:26, οὐ μὴ ἀποθάνῃ is a subjunctive after οὐ μή, will never die.',
        lines: [
          { form: 'ἐγώ εἰμι ἡ ἀνάστασις καὶ ἡ ζωή', sound: 'e-GO ee-MEE hay a-NA-sta-sis kahee hay dzo-AY', gloss: 'I am the resurrection and the life', note: 'εἰμί is the main verb', href: '/lexicon/G2222' },
          { form: 'ὁ πιστεύων εἰς ἐμὲ κἂν ἀποθάνῃ ζήσεται', sound: 'ho pee-STYOO-on ice e-ME KAN a-po-THA-nay DZAY-se-tahee', gloss: 'the one who believes in me, even if he dies, will live', note: 'ἀποθάνῃ is inside κἄν; ζήσεται is the main verb', href: '/lexicon/G599' },
          { form: 'οὐ μὴ ἀποθάνῃ εἰς τὸν αἰῶνα', sound: 'oo may a-po-THA-nay ice ton ahee-O-na', gloss: 'he shall never die', note: 'subjunctive after οὐ μή', href: '/lexicon/G599' },
        ],
      },
      {
        title: 'I have believed',
        body: 'Martha answers with a confession. The perfect πεπίστευκα means I have believed, though the reader\'s English is I believe. The ὅτι clause gives the content: that you are the Christ, the Son of God. The verb εἶ is inside ὅτι and is not the main verb.',
        lines: [
          { form: 'ἐγὼ πεπίστευκα', sound: 'e-GO pe-PEE-styoo-ka', gloss: 'I have believed', note: 'perfect; English I believe', href: '/lexicon/G4100' },
          { form: 'ὅτι σὺ εἶ ὁ χριστὸς ὁ υἱὸς τοῦ θεοῦ', sound: 'HO-tee soo ee ho khris-TOS ho hwee-OS too the-OO', gloss: 'that you are the Christ, the Son of God', note: 'εἶ is inside ὅτι', href: '/lexicon/G2316' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does κἄν mean with the subjunctive, and which verb in 11:25 sits inside it?', answer: 'Even if; ἀποθάνῃ sits inside κἄν.' },
      { prompt: 'In 11:25, which verb is the main verb of the claim about the believer?', answer: 'ζήσεται, will live.' },
      { prompt: 'In 11:27, what does πεπίστευκα mean, and is εἶ the main verb?', answer: 'I have believed (English: I believe). εἶ is inside ὅτι, so it is not the main verb.' },
    ],
  }
}

function jesusWept(): CourseLesson {
  return {
    slug: 'jesus-wept',
    title: 'Jesus wept',
    aim: 'Read John 11:28–37, noticing the perfect τεθείκατε and the aorist ἐδάκρυσεν.',
    practices: ['Say ποῦ τεθείκατε αὐτόν; aloud and give the sense: where have you laid him?', 'Read ἐδάκρυσεν ὁ Ἰησοῦς and name the tense of ἐδάκρυσεν.'],
    passage: { reference: 'John 11:28–37', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'The perfect τεθείκατε',
        body: 'τεθείκατε is perfect, so it looks at a completed action and its present result: you have laid him, and he is still there. The aorist ἐδάκρυσεν just reports the act, Jesus wept.',
      },
    ],
    steps: [
      {
        title: 'Martha calls Mary',
        body: 'Martha speaks quietly to her sister. πάρεστιν is present, he is here. The participle εἰποῦσα is not the main verb; ἀπῆλθεν and ἐφώνησεν are.',
        lines: [
          { form: 'ὁ διδάσκαλος πάρεστιν', sound: 'ho dee-DA-ska-los PA-re-stin', gloss: 'the Teacher is here', note: 'πάρεστιν is present.', href: '/lexicon/G3918' },
          { form: 'καὶ φωνεῖ σε', sound: 'kahee fo-NEE se', gloss: 'and he is calling you', href: '/lexicon/G5455' },
        ],
      },
      {
        title: 'Jesus has not yet come',
        body: 'The narrator explains where Jesus is. οὔπω ἐληλύθει is pluperfect, he had not yet come. ἦν is the main verb, he was still in the place.',
        lines: [
          { form: 'οὔπω δὲ ἐληλύθει ὁ Ἰησοῦς', sound: 'OO-po de e-lay-LOO-thee ho ee-ay-SOOS', gloss: 'Jesus had not yet come', note: 'ἐληλύθει is pluperfect.', href: '/lexicon/G2064' },
        ],
      },
      {
        title: 'Where have you laid him?',
        body: 'Jesus asks the question with the perfect τεθείκατε. The answer is short: Lord, come and see. Then the aorist ἐδάκρυσεν states that Jesus wept.',
        lines: [
          { form: 'ποῦ τεθείκατε αὐτόν', sound: 'POO te-THEE-ka-te ow-TON', gloss: 'where have you laid him', note: 'τεθείκατε is perfect.', href: '/lexicon/G5087' },
          { form: 'ἐδάκρυσεν ὁ Ἰησοῦς', sound: 'e-DA-kroo-sen ho ee-ay-SOOS', gloss: 'Jesus wept', note: 'ἐδάκρυσεν is aorist.', href: '/lexicon/G1145' },
          { form: 'εἰ ἦς ὧδε οὐκ ἄν μου ἀπέθανεν ὁ ἀδελφός', sound: 'ee AYS HO-de ook an moo a-PE-tha-nen ho a-del-FOS', gloss: 'if you had been here, my brother would not have died', note: 'ἦς is inside εἰ. ἀπέθανεν with ἄν is the verb of the result.', href: '/lexicon/G599' },
          { form: 'οὐκ ἐδύνατο οὗτος ὁ ἀνοίξας τοὺς ὀφθαλμοὺς τοῦ τυφλοῦ ποιῆσαι', sound: 'ook e-DOO-na-to HOO-tos ho a-NOYX-as tooce o-fthal-MOOCE too too-FLOO poy-AY-sahee', gloss: 'Could not this man, who opened the eyes of the blind man, have acted', note: 'ἐδύνατο is the main verb. ποιῆσαι is the infinitive. ὁ ἀνοίξας is a participle.', href: '/lexicon/G1410' },
          { form: 'ἵνα καὶ οὗτος μὴ ἀποθάνῃ', sound: 'HEE-na kahee HOO-tos may a-po-THA-nay', gloss: 'so that this man also would not die', note: 'This ἵνα is the purpose of ποιῆσαι. ἀποθάνῃ is not the main verb. The reader’s English is kept this man from dying.', href: '/lexicon/G599' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is τεθείκατε, and what does it mean here?', answer: 'Perfect: where have you laid him?' },
      { prompt: 'In 11:32, what is the main verb of the result clause εἰ ἦς ὧδε οὐκ ἄν ... ἀπέθανεν?', answer: 'ἀπέθανεν, with ἄν: he would not have died. ἦς is inside εἰ.' },
      { prompt: 'In 11:37, what is the main verb, and what is ἵνα ... μὴ ἀποθάνῃ doing?', answer: 'ἐδύνατο, could he. ἵνα μὴ ἀποθάνῃ is the purpose of the infinitive ποιῆσαι: so that this man would not die.' },
    ],
  }
}

function lazarusComeOut(): CourseLesson {
  return {
    slug: 'lazarus-come-out',
    title: 'Lazarus, come out',
    aim: 'Read John 11:38–44, learning ἄφετε with an infinitive and the command Λάζαρε δεῦρο ἔξω.',
    practices: ['Read λύσατε αὐτὸν καὶ ἄφετε αὐτὸν ὑπάγειν and point out the infinitive.', 'Say ἤδη ὄζει and give both senses: already it smells, there will be an odor.'],
    passage: { reference: 'John 11:38–44', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'ἄφετε with the infinitive',
        body: 'ἄφετε is the command, let. ὑπάγειν is an infinitive, to go, and it is not the main verb. So ἄφετε αὐτὸν ὑπάγειν means let him go.',
      },
    ],
    steps: [
      {
        title: 'Take away the stone',
        body: 'Jesus gives a command, ἄρατε. Martha objects with a present tense, ἤδη ὄζει, already it smells; English often says there will be an odor. ἐστιν is the main verb of her explanation.',
        lines: [
          { form: 'ἄρατε τὸν λίθον', sound: 'A-ra-te ton LEE-thon', gloss: 'take away the stone', href: '/lexicon/G142' },
          { form: 'ἤδη ὄζει', sound: 'AY-day O-dzee', gloss: 'already it smells', note: 'English: there will be an odor.', href: '/lexicon/G3605' },
          { form: 'τεταρταῖος γάρ ἐστιν', sound: 'te-tar-TAHEE-os gar ES-tin', gloss: 'for it is the fourth day', note: 'English: for he has been dead four days.', href: '/lexicon/G5066' },
        ],
      },
      {
        title: 'If you believed',
        body: 'The question is introduced by εἶπον, the main verb. The clause ἐὰν πιστεύσῃς ὄψῃ sits inside ὅτι. πιστεύσῃς is inside ἐάν, and ὄψῃ is not the main verb of the sentence.',
        lines: [
          { form: 'οὐκ εἶπόν σοι', sound: 'ook EE-pon soy', gloss: 'did I not tell you', note: 'εἶπον is the main verb.', href: '/lexicon/G2036' },
          { form: 'ἐὰν πιστεύσῃς ὄψῃ τὴν δόξαν τοῦ θεοῦ', sound: 'e-AN pee-STYOO-sace OPS-ay tayn DOX-an too the-OO', gloss: 'if you believed you would see the glory of God', note: 'This whole clause is inside ὅτι, what he had said. εἶπον is the main verb of the question. πιστεύσῃς is inside ἐάν. ὄψῃ is not the main verb of the sentence.', href: '/lexicon/G3708' },
        ],
      },
      {
        title: 'Lazarus, come out',
        body: 'Jesus cries with a loud voice. Λάζαρε δεῦρο ἔξω is the call: Lazarus, come out. Then he commands the bystanders: λύσατε and ἄφετε, with the infinitive ὑπάγειν.',
        lines: [
          { form: 'Λάζαρε δεῦρο ἔξω', sound: 'LA-dza-re DYOO-ro EX-o', gloss: 'Lazarus, come out', href: '/lexicon/G1854' },
          { form: 'λύσατε αὐτὸν καὶ ἄφετε αὐτὸν ὑπάγειν', sound: 'LOO-sa-te ow-TON kahee A-fe-te ow-TON hoo-PA-ghin', gloss: 'unbind him and let him go', note: 'ὑπάγειν is an infinitive, not the main verb.', href: '/lexicon/G5217' },
        ],
      },
    ],
    checks: [
      { prompt: 'In ἄφετε αὐτὸν ὑπάγειν, which word is the command and which is the infinitive?', answer: 'ἄφετε is the command, let; ὑπάγειν is the infinitive, to go.' },
      { prompt: 'What does ἤδη ὄζει mean, and how does the ESV render it?', answer: 'Already it smells. The reader’s English is there will be an odor.' },
      { prompt: 'In 11:40, what is the main verb of the question, and where does ἐὰν πιστεύσῃς ὄψῃ sit?', answer: 'εἶπον is the main verb; the ἐάν clause is inside ὅτι, and ὄψῃ is not the main verb.' },
    ],
  }
}

function everyoneWillBelieve(): CourseLesson {
  return {
    slug: 'everyone-will-believe',
    title: 'Everyone will believe',
    aim: 'Read John 11:45–48, focusing on the future πιστεύσουσιν in the result clause.',
    practices: ['Read ἐὰν ἀφῶμεν αὐτὸν οὕτως πάντες πιστεύσουσιν εἰς αὐτόν and name the main verb.', 'Say τί ποιοῦμεν and give the sense: what are we to do?'],
    passage: { reference: 'John 11:45–48', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'The future πιστεύσουσιν',
        body: 'πιστεύσουσιν is future, they will believe. It is the main verb of the result. ἀφῶμεν is inside ἐάν, so it is not the main verb. The present ποιοῦμεν is the council\'s question, what are we to do?',
      },
    ],
    steps: [
      {
        title: 'Many believed',
        body: 'Many who had come with Mary saw what Jesus did. ἐπίστευσαν is aorist, they believed; it is not the new point. The participles ἐλθόντες and θεασάμενοι set the scene.',
        lines: [
          { form: 'Πολλοὶ οὖν ἐκ τῶν Ἰουδαίων', sound: 'pol-LOY oon ek ton ee-oo-DAHEE-on', gloss: 'many of the Jews therefore', href: '/lexicon/G2453' },
          { form: 'ἐπίστευσαν εἰς αὐτόν', sound: 'e-PEE-styoo-san ice ow-TON', gloss: 'believed in him', note: 'ἐπίστευσαν is aorist.', href: '/lexicon/G4100' },
        ],
      },
      {
        title: 'What are we to do?',
        body: 'The chief priests and Pharisees gather the council. τί ποιοῦμεν is present, what are we doing; English says what are we to do? ὅτι introduces the reason: this man performs many signs.',
        lines: [
          { form: 'τί ποιοῦμεν', sound: 'tee poy-OO-men', gloss: 'what are we to do', note: 'ποιοῦμεν is present.', href: '/lexicon/G4160' },
          { form: 'πολλὰ ποιεῖ σημεῖα', sound: 'pol-LA poy-EE say-MEE-a', gloss: 'he performs many signs', href: '/lexicon/G4160' },
        ],
      },
      {
        title: 'Everyone will believe',
        body: 'The council fears the outcome. ἀφῶμεν is inside ἐάν, not the main verb. πιστεύσουσιν is the future main verb of the result: everyone will believe in him.',
        lines: [
          { form: 'ἐὰν ἀφῶμεν αὐτὸν οὕτως', sound: 'e-AN a-FO-men ow-TON HOO-toce', gloss: 'if we let him go on like this', note: 'ἀφῶμεν is inside ἐάν.', href: '/lexicon/G863' },
          { form: 'πάντες πιστεύσουσιν εἰς αὐτόν', sound: 'PAN-tes pee-STYOO-soo-sin ice ow-TON', gloss: 'everyone will believe in him', note: 'πιστεύσουσιν is future.', href: '/lexicon/G4100' },
        ],
      },
    ],
    checks: [
      { prompt: 'What tense is πιστεύσουσιν, and what is its role in the sentence?', answer: 'Future, they will believe; it is the main verb of the result.' },
      { prompt: 'What is ἀφῶμεν doing in ἐὰν ἀφῶμεν αὐτόν?', answer: 'It is inside ἐάν, so it is not the main verb: if we let him go on.' },
      { prompt: 'How does the ESV render τί ποιοῦμεν?', answer: 'What are we to do?' },
    ],
  }
}

function itIsBetter(): CourseLesson {
  return {
    slug: 'it-is-better',
    title: 'It is better that one man die',
    aim: 'Read John 11:49–53, learning that συμφέρει ἵνα states what is better, not a purpose.',
    practices: ['Read συμφέρει ὑμῖν ἵνα εἷς ἄνθρωπος ἀποθάνῃ and name the main verb.', 'Compare ἐβουλεύσαντο ἵνα ἀποκτείνωσιν and say why that ἵνα is purpose.'],
    passage: { reference: 'John 11:49–53', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'συμφέρει ἵνα is content, not purpose',
        body: 'συμφέρει is the main verb, it is better. The ἵνα clause tells what is better: that one man should die for the people. It is not a purpose. By contrast, ἐβουλεύσαντο ἵνα ἀποκτείνωσιν is purpose: they made plans in order to kill him.',
      },
    ],
    steps: [
      {
        title: 'Caiaphas speaks',
        body: 'Caiaphas, high priest that year, addresses the council. ὢν is a participle, not the main verb; εἶπεν is. He says they know nothing at all.',
        lines: [
          { form: 'Εἷς δέ τις ἐξ αὐτῶν Καϊάφας', sound: 'HAYS de tis ex ow-TOHN kai-A-fas', gloss: 'but one of them, Caiaphas', href: '/lexicon/G2533' },
          { form: 'ὑμεῖς οὐκ οἴδατε οὐδέν', sound: 'hoo-MICE ook OY-da-te oo-DEN', gloss: 'you know nothing at all', href: '/lexicon/G1492' },
        ],
      },
      {
        title: 'It is better',
        body: 'συμφέρει is the main verb, it is better. The ἵνα clause gives the content: that one man should die for the people. ἀποθάνῃ is inside ἵνα, not the main verb. ὑπὲρ τοῦ λαοῦ is for the people; τοῦ λαοῦ is genitive.',
        lines: [
          { form: 'συμφέρει ὑμῖν', sound: 'soom-FE-ree hoo-MIN', gloss: 'it is better for you', note: 'συμφέρει is the main verb.', href: '/lexicon/G4851' },
          { form: 'ἵνα εἷς ἄνθρωπος ἀποθάνῃ ὑπὲρ τοῦ λαοῦ', sound: 'HEE-na HICE AN-thro-pos a-po-THA-nay hoo-PER too la-OO', gloss: 'that one man should die for the people', note: 'ἀποθάνῃ is inside ἵνα; τοῦ λαοῦ is genitive.', href: '/lexicon/G599' },
        ],
      },
      {
        title: 'They plan to kill him',
        body: 'The narrator notes that Caiaphas prophesied. ἔμελλεν is inside ὅτι, that he was about to die; ἐπροφήτευσεν is the main verb. Then ἐβουλεύσαντο ἵνα ἀποκτείνωσιν is purpose: they made plans in order to kill him.',
        lines: [
          { form: 'ἀφ᾽ ἑαυτοῦ οὐκ εἶπεν', sound: 'af he-ow-TOO ook EE-pen', gloss: 'he did not speak of his own accord', note: 'The reader’s English is He did not say this of his own accord.', href: '/lexicon/G2036' },
          { form: 'ἐβουλεύσαντο ἵνα ἀποκτείνωσιν αὐτόν', sound: 'e-boo-LYOO-san-to HEE-na a-po-KTEE-no-sin ow-TON', gloss: 'they made plans to put him to death', note: 'Here ἵνα is purpose; ἀποκτείνωσιν is not the main verb.', href: '/lexicon/G615' },
        ],
      },
    ],
    checks: [
      { prompt: 'In συμφέρει ὑμῖν ἵνα εἷς ἄνθρωπος ἀποθάνῃ, is the ἵνα clause purpose?', answer: 'No. It tells the content of συμφέρει: it is better that one man should die.' },
      { prompt: 'What case is τοῦ λαοῦ in ὑπὲρ τοῦ λαοῦ, and what does the phrase mean?', answer: 'Genitive; for the people.' },
      { prompt: 'In 11:53, why is ἵνα ἀποκτείνωσιν purpose?', answer: 'Because ἐβουλεύσαντο means they made plans; the ἵνα clause gives the aim, in order to kill him.' },
    ],
  }
}

function noLongerOpenly(): CourseLesson {
  return {
    slug: 'no-longer-openly',
    title: 'No longer openly',
    aim: 'Read John 11:54–57, focusing on οὐκέτι and the imperfect περιεπάτει.',
    practices: ['Read οὐκέτι παρρησίᾳ περιεπάτει and give the sense: he no longer walked openly.', 'Find δεδώκεισαν and name its tense: pluperfect, they had given.'],
    passage: { reference: 'John 11:54–57', href: john11 },
    status: 'ready',
    notes: [
      {
        title: 'οὐκέτι with the imperfect',
        body: 'οὐκέτι means no longer. περιεπάτει is imperfect, he was walking; English says walked. Together: he no longer walked openly among the Jews.',
      },
    ],
    steps: [
      {
        title: 'Jesus withdraws',
        body: 'The narrator reports a change. οὐκέτι παρρησίᾳ περιεπάτει: no longer openly was he walking. The imperfect περιεπάτει is the main verb; ἀπῆλθεν and ἔμεινεν follow.',
        lines: [
          { form: 'Ὁ οὖν Ἰησοῦς οὐκέτι παρρησίᾳ περιεπάτει', sound: 'ho oon ee-ay-SOOS oo-KE-tee par-ray-SEE-a pe-ree-e-PA-tee', gloss: 'Jesus therefore no longer walked openly', note: 'περιεπάτει is imperfect.', href: '/lexicon/G4043' },
          { form: 'κἀκεῖ ἔμεινεν μετὰ τῶν μαθητῶν', sound: 'ka-KEE E-mee-nen me-TA ton ma-thay-TON', gloss: 'and there he stayed with the disciples', href: '/lexicon/G3306' },
        ],
      },
      {
        title: 'The Passover near',
        body: 'The Passover was near, and many went up to Jerusalem. ἵνα ἁγνίσωσιν is purpose, to purify themselves; ἁγνίσωσιν is not the main verb. ἀνέβησαν is.',
        lines: [
          { form: 'Ἦν δὲ ἐγγὺς τὸ πάσχα τῶν Ἰουδαίων', sound: 'ayn de eng-GOOS to PAS-kha ton ee-oo-DAHEE-on', gloss: 'now the Passover of the Jews was at hand', href: '/lexicon/G2453' },
          { form: 'ἵνα ἁγνίσωσιν ἑαυτούς', sound: 'HEE-na hag-NEE-so-sin he-ow-TOOCE', gloss: 'to purify themselves', note: 'Purpose; ἁγνίσωσιν is not the main verb.', href: '/lexicon/G48' },
        ],
      },
      {
        title: 'Orders to report him',
        body: 'They looked for Jesus in the temple. τί δοκεῖ ὑμῖν is the question, what do you think; δοκεῖ is the main verb. The chief priests had given orders: δεδώκεισαν is pluperfect, they had given. The ἵνα clause tells the content of the orders, not a purpose.',
        lines: [
          { form: 'τί δοκεῖ ὑμῖν', sound: 'tee do-KEE hoo-MIN', gloss: 'what do you think', note: 'δοκεῖ is the main verb.', href: '/lexicon/G1380' },
          { form: 'δεδώκεισαν δὲ οἱ ἀρχιερεῖς καὶ οἱ Φαρισαῖοι ἐντολὰς', sound: 'de-DO-kee-san de hoy ar-khee-e-RICE kahee hoy fa-ree-SAHEE-oy en-to-LAS', gloss: 'the chief priests and the Pharisees had given orders', note: 'δεδώκεισαν is pluperfect.', href: '/lexicon/G1325' },
          { form: 'ἀνέβησαν πολλοὶ εἰς Ἱεροσόλυμα', sound: 'a-NE-bay-san pol-LOY ice hee-e-ro-SO-loo-ma', gloss: 'many went up to Jerusalem', note: 'ἀνέβησαν is the main verb of this clause.', href: '/lexicon/G305' },
          { form: 'ὅτι οὐ μὴ ἔλθῃ εἰς τὴν ἑορτήν', sound: 'HO-tee oo may EL-thay ice tayn he-or-TAYN', gloss: 'that he will not come to the feast', note: 'ἔλθῃ is subjunctive after οὐ μή, inside ὅτι. It is not the main verb. δοκεῖ is. The reader’s English is That he will not come to the feast at all?', href: '/lexicon/G2064' },
          { form: 'ἵνα ἐάν τις γνῷ ποῦ ἐστιν μηνύσῃ', sound: 'HEE-na e-AN tis GNO POO ES-tin may-NOO-say', gloss: 'that if anyone knew where he was, he should let them know', note: 'This ἵνα tells the content of the orders. It is not purpose. γνῷ and μηνύσῃ are not the main verb.', href: '/lexicon/G3377' },
          { form: 'ὅπως πιάσωσιν αὐτόν', sound: 'HO-poce pee-A-so-sin ow-TON', gloss: 'so that they might arrest him', note: 'ὅπως here is purpose. πιάσωσιν is not the main verb.', href: '/lexicon/G4084' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does οὐκέτι mean, and what tense is περιεπάτει?', answer: 'No longer. περιεπάτει is imperfect, he was walking. The reader’s English is walked.' },
      { prompt: 'In 11:55, what is the main verb, and what is ἵνα ἁγνίσωσιν?', answer: 'ἀνέβησαν is the main verb; ἵνα ἁγνίσωσιν is purpose, to purify themselves.' },
      { prompt: 'In 11:57, is the ἵνα ἐάν τις γνῷ ... μηνύσῃ clause purpose?', answer: 'No. It tells the content of the orders: that if anyone knew, he should report. δεδώκεισαν is the main verb.' },
    ],
  }
}

function threeHundredDenarii(): CourseLesson {
  return {
    slug: 'three-hundred-denarii',
    title: 'Three hundred denarii',
    aim: 'Read the complaint about the ointment and see how a genitive names the price it was not sold for.',
    practices: ['Say why Judas names a price in 12:5.', 'Find the main verb of 12:6 and of 12:7.'],
    passage: { reference: 'John 12:1–8', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'Genitive of price',
        body: 'In τριακοσίων δηναρίων both words are genitive, and together they answer the question for how much. English says for three hundred denarii; Greek simply puts the price in the genitive after ἐπράθη, was it not sold.',
      },
    ],
    steps: [
      {
        title: 'The price named',
        body: 'Judas asks a question about the ointment. The verb ἐπράθη is aorist passive, was it not sold. The price stands in the genitive: τριακοσίων δηναρίων, for three hundred denarii.',
        lines: [
          { form: 'οὐκ ἐπράθη', sound: 'ook e-PRA-thay', gloss: 'was it not sold', note: 'aorist passive', href: '/lexicon/G4097' },
          { form: 'τριακοσίων δηναρίων', sound: 'tree-a-ko-SEE-on day-na-REE-on', gloss: 'for three hundred denarii', note: 'both genitive', href: '/lexicon/G1220' },
        ],
      },
      {
        title: 'Why he said it',
        body: 'John tells us the reason behind the question. The main verb is εἶπεν, he said. The two ὅτι clauses give the reason: not because he cared for the poor, but because he was a thief. ἔμελεν and ἦν sit inside those clauses and are not the main verb.',
        lines: [
          { form: 'εἶπεν δὲ τοῦτο', sound: 'EE-pen de TOO-to', gloss: 'he said this', note: 'main verb', href: '/lexicon/G2036' },
          { form: 'οὐχ ὅτι περὶ τῶν πτωχῶν ἔμελεν αὐτῷ', sound: 'ookh HO-tee pe-REE ton pto-KHON E-me-len ow-TO', gloss: 'not because he cared about the poor', note: 'ἔμελεν is inside ὅτι. It is not the main verb. εἶπεν is.', href: '/lexicon/G3199' },
          { form: 'ἀλλ᾽ ὅτι κλέπτης ἦν', sound: 'all HO-tee KLEP-tace ayn', gloss: 'but because he was a thief', note: 'ἦν is inside ὅτι', href: '/lexicon/G2812' },
        ],
      },
      {
        title: 'Leave her alone',
        body: 'Jesus answers with a command, ἄφες αὐτήν, leave her alone. Then comes ἵνα with τηρήσῃ: this is purpose, so that she may keep it. τηρήσῃ is not the main verb; the command ἄφες is.',
        lines: [
          { form: 'ἄφες αὐτήν', sound: 'A-fes ow-TAYN', gloss: 'leave her alone', note: 'command', href: '/lexicon/G863' },
          { form: 'ἵνα', sound: 'HEE-na', gloss: 'so that', note: 'purpose', href: '/lexicon/G2443' },
          { form: 'τηρήσῃ αὐτό', sound: 'tay-RAY-say ow-TO', gloss: 'she may keep it', note: 'not the main verb', href: '/lexicon/G5083' },
        ],
      },
    ],
    checks: [
      { prompt: 'In τριακοσίων δηναρίων, what case are both words, and what do they express?', answer: 'Both are genitive, expressing the price: for three hundred denarii.' },
      { prompt: 'What is the main verb of 12:6, and what are ἔμελεν and ἦν doing?', answer: 'εἶπεν is the main verb; ἔμελεν and ἦν stand inside the ὅτι clauses.' },
      { prompt: 'In 12:7, is τηρήσῃ the main verb?', answer: 'No. ἄφες is the command; ἵνα τηρήσῃ states purpose, so that she may keep it.' },
    ],
  }
}

function toSeeLazarus(): CourseLesson {
  return {
    slug: 'to-see-lazarus',
    title: 'To see Lazarus',
    aim: 'Read the crowd\'s purpose and the imperfect verbs that describe what many were doing.',
    practices: ['Name the main verb of 12:9 and of 12:10.', 'Explain what ὑπῆγον and ἐπίστευον describe.'],
    passage: { reference: 'John 12:9–11', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'The imperfect',
        body: 'The imperfect ὑπῆγον and ἐπίστευον present action as ongoing: they were going away and were believing. Follow the reader\'s English here — were going away, were believing — rather than a simple past.',
      },
    ],
    steps: [
      {
        title: 'The crowd comes',
        body: 'Many Jews learn that Jesus is there. The main verb is ἦλθον, they came. They come not only on account of him but also ἵνα καὶ τὸν Λάζαρον ἴδωσιν, in order to see Lazarus also. ἴδωσιν is not the main verb.',
        lines: [
          { form: 'καὶ ἦλθον', sound: 'kahee AYL-thon', gloss: 'and they came', note: 'main verb', href: '/lexicon/G2064' },
          { form: 'ἵνα καὶ τὸν Λάζαρον ἴδωσιν', sound: 'HEE-na kahee ton LA-dza-ron EE-do-sin', gloss: 'in order to see Lazarus also', note: 'purpose', href: '/lexicon/G1492' },
        ],
      },
      {
        title: 'A plan to kill',
        body: 'The chief priests make a plan. The main verb is ἐβουλεύσαντο, they made plans. The ἵνα clause gives the purpose: in order to kill Lazarus also. ἀποκτείνωσιν is not the main verb.',
        lines: [
          { form: 'ἐβουλεύσαντο δὲ οἱ ἀρχιερεῖς', sound: 'e-boo-LYOO-san-to de hoy ar-khee-e-RICE', gloss: 'so the chief priests made plans', note: 'main verb', href: '/lexicon/G1011' },
          { form: 'ἵνα καὶ τὸν Λάζαρον ἀποκτείνωσιν', sound: 'HEE-na kahee ton LA-dza-ron a-po-KTEE-no-sin', gloss: 'in order to kill Lazarus also', note: 'purpose', href: '/lexicon/G615' },
        ],
      },
      {
        title: 'Many were going and believing',
        body: 'The reason is given with ὅτι: because of him many were going away and were believing in Jesus. The imperfects ὑπῆγον and ἐπίστευον show ongoing action. Read them as were going away and were believing.',
        lines: [
          { form: 'πολλοὶ δι᾽ αὐτὸν ὑπῆγον', sound: 'pol-LOY dee ow-TON hoo-PAY-gon', gloss: 'many were going away because of him', note: 'imperfect', href: '/lexicon/G5217' },
          { form: 'καὶ ἐπίστευον εἰς τὸν Ἰησοῦν', sound: 'kahee e-PEE-styoo-on ice ton ee-ay-SOON', gloss: 'and were believing in Jesus', note: 'imperfect', href: '/lexicon/G4100' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of 12:9, and what does the ἵνα clause express?', answer: 'ἦλθον is the main verb; the ἵνα clause expresses purpose, in order to see Lazarus also.' },
      { prompt: 'What is the main verb of 12:10?', answer: 'ἐβουλεύσαντο, they made plans; ἀποκτείνωσιν is in the purpose clause.' },
      { prompt: 'How should ὑπῆγον and ἐπίστευον be read?', answer: 'As imperfects: they were going away and were believing.' },
    ],
  }
}

function fearNot(): CourseLesson {
  return {
    slug: 'fear-not',
    title: 'Fear not',
    aim: 'Read the command to Zion and the participle that describes the coming king.',
    practices: ['Identify the person addressed by μὴ φοβοῦ.', 'Find the main verb of 12:16.'],
    passage: { reference: 'John 12:12–16', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'A command and a participle',
        body: 'μὴ φοβοῦ is a command to one person, the daughter of Zion: do not fear. The king\'s coming is ἔρχεται, present, is coming; καθήμενος, sitting, is a participle and not the main verb.',
      },
    ],
    steps: [
      {
        title: 'The king comes',
        body: 'The quotation addresses Zion directly. θυγάτηρ is vocative, daughter. The command μὴ φοβοῦ is singular: do not fear. Then ἔρχεται, is coming, is present, and καθήμενος, sitting, describes the king without being the main verb.',
        lines: [
          { form: 'μὴ φοβοῦ', sound: 'may fo-BOO', gloss: 'do not fear', note: 'command to one person', href: '/lexicon/G5399' },
          { form: 'θυγάτηρ Σιών', sound: 'thoo-GA-tayr see-ON', gloss: 'daughter of Zion', note: 'vocative', href: '/lexicon/G4622' },
          { form: 'ἔρχεται', sound: 'ER-khe-tahee', gloss: 'is coming', note: 'present', href: '/lexicon/G2064' },
          { form: 'καθήμενος', sound: 'ka-THAY-me-nos', gloss: 'sitting', note: 'participle', href: '/lexicon/G2521' },
        ],
      },
      {
        title: 'Written beforehand',
        body: 'Jesus finds a young donkey and sits on it, just as it is written. γεγραμμένον is a perfect participle, written. The main verb of the sentence is ἐκάθισεν, he sat.',
        lines: [
          { form: 'ἐκάθισεν ἐπ᾽ αὐτό', sound: 'e-KA-thee-sen ep ow-TO', gloss: 'he sat on it', note: 'main verb', href: '/lexicon/G2523' },
          { form: 'καθώς ἐστιν γεγραμμένον', sound: 'ka-THOCE ES-tin ghe-gram-ME-non', gloss: 'just as it is written', note: 'perfect participle', href: '/lexicon/G1125' },
        ],
      },
      {
        title: 'Then they remembered',
        body: 'The disciples did not understand at first. The main verb is ἐμνήσθησαν, they remembered. ὅτε ἐδοξάσθη, when he was glorified, is a time clause, not the main verb. The ὅτι clause tells what they remembered, and ἦν sits inside it.',
        lines: [
          { form: 'ὅτε ἐδοξάσθη Ἰησοῦς', sound: 'HO-te e-dox-AS-thay ee-ay-SOOS', gloss: 'when Jesus was glorified', note: 'time clause', href: '/lexicon/G1392' },
          { form: 'τότε ἐμνήσθησαν', sound: 'TO-te em-NAYS-thay-san', gloss: 'then they remembered', note: 'main verb', href: '/lexicon/G3403' },
          { form: 'ὅτι ταῦτα ἦν ἐπ᾽ αὐτῷ γεγραμμένα', sound: 'HO-tee TOW-ta ayn ep ow-TO ghe-gram-ME-na', gloss: 'that these things had been written about him', note: 'ἦν inside ὅτι', href: '/lexicon/G1125' },
        ],
      },
    ],
    checks: [
      { prompt: 'To whom is μὴ φοβοῦ spoken, and is it singular or plural?', answer: 'To the daughter of Zion, one person; it is singular.' },
      { prompt: 'Is καθήμενος the main verb of 12:15?', answer: 'No, it is a participle, sitting; ἔρχεται is the main verb.' },
      { prompt: 'What is the main verb of 12:16, and what is ἐδοξάσθη?', answer: 'ἐμνήσθησαν, they remembered, is the main verb; ἐδοξάσθη is inside the ὅτε clause.' },
    ],
  }
}

function heHadDoneThisSign(): CourseLesson {
  return {
    slug: 'he-had-done-this-sign',
    title: 'He had done this sign',
    aim: 'Read the report about the sign and the perfect infinitive that expresses what was heard.',
    practices: ['Find the main verb of 12:18.', 'Decide whether θεωρεῖτε is a command.'],
    passage: { reference: 'John 12:17–19', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'The perfect infinitive',
        body: 'In ὅτι ἤκουσαν τοῦτο αὐτὸν πεποιηκέναι τὸ σημεῖον, the infinitive πεποιηκέναι is perfect: to have done. It reports what they heard, and it is not a main verb. ἤκουσαν itself stands inside ὅτι.',
      },
    ],
    steps: [
      {
        title: 'The crowd testifies',
        body: 'The crowd that was with him keeps bearing witness. The main verb is Ἐμαρτύρει, was bearing witness. The ὅτε clause recalls when he called Lazarus out and raised him.',
        lines: [
          { form: 'Ἐμαρτύρει οὖν ὁ ὄχλος', sound: 'e-mar-TOO-ree oon ho O-khlos', gloss: 'the crowd therefore was bearing witness', note: 'main verb', href: '/lexicon/G3140' },
          { form: 'ὅτε τὸν Λάζαρον ἐφώνησεν', sound: 'HO-te ton LA-dza-ron e-FO-nay-sen', gloss: 'when he called Lazarus', note: 'time clause', href: '/lexicon/G5455' },
        ],
      },
      {
        title: 'What they heard',
        body: 'The crowd went to meet him because they heard that he had done this sign. The main verb is ὑπήντησεν, went to meet. ἤκουσαν is inside ὅτι, and πεποιηκέναι is a perfect infinitive: to have done.',
        lines: [
          { form: 'ὑπήντησεν αὐτῷ ὁ ὄχλος', sound: 'hoo-PAYN-tay-sen ow-TO ho O-khlos', gloss: 'the crowd went to meet him', note: 'main verb', href: '/lexicon/G5221' },
          { form: 'ὅτι ἤκουσαν', sound: 'HO-tee AY-koo-san', gloss: 'because they heard', note: 'inside ὅτι', href: '/lexicon/G191' },
          { form: 'τοῦτο αὐτὸν πεποιηκέναι τὸ σημεῖον', sound: 'TOO-to ow-TON pe-poy-ay-KE-nahee to say-MEE-on', gloss: 'that he had done this sign', note: 'perfect infinitive', href: '/lexicon/G4160' },
        ],
      },
      {
        title: 'You see',
        body: 'The Pharisees speak to one another. θεωρεῖτε is a statement, you see, not a command. The ὅτι clause says you gain nothing, with ὠφελεῖτε inside it. The main verb of the last sentence is ἀπῆλθεν, has gone.',
        lines: [
          { form: 'θεωρεῖτε', sound: 'the-o-REE-te', gloss: 'you see', note: 'statement, not a command', href: '/lexicon/G2334' },
          { form: 'ὅτι οὐκ ὠφελεῖτε οὐδέν', sound: 'HO-tee ook o-fe-LEE-te oo-DEN', gloss: 'that you are gaining nothing', note: 'ὠφελεῖτε inside ὅτι', href: '/lexicon/G5623' },
          { form: 'ὁ κόσμος ὀπίσω αὐτοῦ ἀπῆλθεν', sound: 'ho KOS-mos o-PEE-so ow-TOO a-PAYL-then', gloss: 'the world has gone after him', note: 'ἀπῆλθεν is the main verb of this sentence. It is aorist. The reader’s English is has gone.', href: '/lexicon/G565' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the main verb of 12:18, and what is ἤκουσαν?', answer: 'ὑπήντησεν is the main verb; ἤκουσαν stands inside the ὅτι clause.' },
      { prompt: 'What does πεποιηκέναι express?', answer: 'A perfect infinitive: to have done; it reports what they heard, not a main verb.' },
      { prompt: 'Is θεωρεῖτε a command in 12:19?', answer: 'No, it is a statement: you see.' },
    ],
  }
}

function letHimFollow(): CourseLesson {
  return {
    slug: 'let-him-follow',
    title: 'Let him follow me',
    aim: 'Read the third-person command ἀκολουθείτω and tell it apart from the main verbs around it.',
    practices: ['Match ἐμοὶ ἀκολουθείτω to the ESV sense \'he must follow me.\'', 'Find the main verb in 12:23 and in 12:24.'],
    passage: { reference: 'John 12:20–26', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'The third-person command',
        body: 'A command can name someone who is not the person spoken to. ἀκολουθείτω is let him follow. With ἐμοί it is let him follow me. The reader\'s English is he must follow me.',
      },
    ],
    steps: [
      {
        title: 'The hour has come',
        body: 'Jesus answers the request of the Greeks with a statement about his hour. ἐλήλυθεν is the main verb, \'has come.\' The ἵνα clause does not state a purpose here; it tells what the hour is for, namely the glorifying of the Son of Man. δοξασθῇ is a subjunctive inside that clause, not the main verb.',
        lines: [
          { form: 'ἐλήλυθεν ἡ ὥρα', sound: 'e-LAY-loo-then hay HO-ra', gloss: 'the hour has come', note: 'ἐλήλυθεν is perfect, main verb', href: '/lexicon/G2064' },
          { form: 'ἵνα δοξασθῇ ὁ υἱὸς τοῦ ἀνθρώπου', sound: 'HEE-na dox-as-THAY ho hwee-OS too an-THRO-poo', gloss: 'for the Son of Man to be glorified', note: 'ἵνα tells what the hour is for; δοξασθῇ is not the main verb', href: '/lexicon/G2443' },
        ],
      },
      {
        title: 'Unless it dies',
        body: 'The grain of wheat is the picture. Inside ἐὰν μή, ἀποθάνῃ is not the main verb. The main verb is μένει, \'it remains,\' and μόνος says \'alone.\' The second ἐὰν δέ clause has φέρει, \'it bears,\' as its main verb.',
        lines: [
          { form: 'ἐὰν μὴ ὁ κόκκος τοῦ σίτου πεσὼν εἰς τὴν γῆν ἀποθάνῃ', sound: 'e-AN may ho KOK-kos too SEE-too pe-SON ice tayn GHAYN a-po-THA-nay', gloss: 'unless a grain of wheat, falling into the earth, dies', note: 'ἀποθάνῃ is inside ἐὰν μή. πεσών is a participle, not the main verb. μένει is.', href: '/lexicon/G599' },
          { form: 'αὐτὸς μόνος μένει', sound: 'ow-TOS MO-nos ME-nee', gloss: 'it remains alone', note: 'μένει is the main verb', href: '/lexicon/G3306' },
        ],
      },
      {
        title: 'Let him follow me',
        body: 'Here is the new command. ἐμοὶ ἀκολουθείτω is third person: \'let him follow me,\' or as your English has it, \'he must follow me.\' The ὅπου clause has εἰμί, \'I am,\' inside it; that is not the main verb of the sentence. The main verb of the promise is ἔσται, \'will be.\'',
        lines: [
          { form: 'ἐμοὶ ἀκολουθείτω', sound: 'e-MOY a-ko-loo-THEE-to', gloss: 'let him follow me', note: 'third-person command; English: he must follow me', href: '/lexicon/G190' },
          { form: 'ὅπου εἰμὶ ἐγώ', sound: 'HO-poo ee-MEE e-GO', gloss: 'where I am', note: 'εἰμί is inside ὅπου, not the main verb', href: '/lexicon/G3699' },
          { form: 'ἐκεῖ καὶ ὁ διάκονος ὁ ἐμὸς ἔσται', sound: 'e-KEE kahee ho dee-A-ko-nos ho e-MOS E-stahee', gloss: 'there will my servant be also', note: 'ἔσται is the main verb', href: '/lexicon/G1249' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 12:23, what does the ἵνα clause tell you?', answer: 'What the hour is for: for the Son of Man to be glorified. It is not purpose, and δοξασθῇ is not the main verb; ἐλήλυθεν is.' },
      { prompt: 'How do you read ἐμοὶ ἀκολουθείτω, and what is the reader’s English?', answer: 'Let him follow me. It is a command about him. The reader’s English is he must follow me.' },
      { prompt: 'In 12:24, which word is the main verb of the first clause, and why not ἀποθάνῃ?', answer: 'μένει, \'it remains.\' ἀποθάνῃ stands inside ἐὰν μή, so it is not the main verb.' },
    ],
  }
}

function whatShallISay(): CourseLesson {
  return {
    slug: 'what-shall-i-say',
    title: 'What shall I say?',
    aim: 'Read the deliberative subjunctive εἴπω in a question and keep it distinct from commands and statements.',
    practices: ['Read τί εἴπω as a question, not a statement.', 'Identify the main verb of 12:32 and of 12:33.'],
    passage: { reference: 'John 12:27–33', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'A question with the subjunctive',
        body: 'The subjunctive can ask what one is to do: τί εἴπω; \'what shall I say?\' It is not a statement of fact and not a command. The command in the same verse is σῶσόν με, \'save me.\' And τετάρακται is perfect: \'is troubled,\' as in \'Now is my soul troubled.\'',
      },
    ],
    steps: [
      {
        title: 'Troubled soul',
        body: 'Jesus speaks of his own soul: τετάρακται, perfect, \'is troubled.\' Then comes the question τί εἴπω; \'what shall I say?\' The answer he rejects is the command σῶσόν με, \'save me, from this hour.\' He states instead that he came for this hour.',
        lines: [
          { form: 'Νῦν ἡ ψυχή μου τετάρακται', sound: 'noon hay psoo-KHAY moo te-TA-ra-ktahee', gloss: 'Now is my soul troubled', note: 'τετάρακται is perfect', href: '/lexicon/G5015' },
          { form: 'τί εἴπω', sound: 'tee EE-po', gloss: 'what shall I say', note: 'subjunctive in a question, not a statement', href: '/lexicon/G2036' },
          { form: 'σῶσόν με ἐκ τῆς ὥρας ταύτης', sound: 'SO-son me ek tays HO-ras TOW-tace', gloss: 'save me from this hour', note: 'σῶσόν is a command', href: '/lexicon/G4982' },
          { form: 'καὶ ἐδόξασα καὶ πάλιν δοξάσω', sound: 'kahee e-DOX-a-sa kahee PA-lin dox-A-so', gloss: 'I have glorified it, and I will glorify it again', note: 'ἐδόξασα is aorist. δοξάσω is future. Neither is the new point of this lesson.', href: '/lexicon/G1392' },
        ],
      },
      {
        title: 'Lifted up and drawing',
        body: 'In 12:32 the lifting up stands inside ἐάν: ὑψωθῶ is not the main verb. The main verb of the claim is ἑλκύσω, future, \'I will draw.\' The Father\'s words in 12:28 use ἐδόξασα, aorist, \'I have glorified,\' and δοξάσω, future, \'I will glorify.\'',
        lines: [
          { form: 'ἐὰν ὑψωθῶ ἐκ τῆς γῆς', sound: 'e-AN hoops-o-THO ek tays GHAYS', gloss: 'if I am lifted up from the earth', note: 'ὑψωθῶ is inside ἐάν, not the main verb. The reader’s English is when I am lifted up.', href: '/lexicon/G5312' },
          { form: 'πάντας ἑλκύσω πρὸς ἐμαυτόν', sound: 'PAN-tas hel-KOO-so pros e-mow-TON', gloss: 'I will draw all people to myself', note: 'ἑλκύσω is future, main verb', href: '/lexicon/G1670' },
        ],
      },
      {
        title: 'What kind of death',
        body: 'John explains the saying. ἔλεγεν is imperfect, \'he was saying,\' and it is the main verb. ἤμελλεν is also imperfect, \'he was going to,\' and ἀποθνῄσκειν is an infinitive after it, not a main verb.',
        lines: [
          { form: 'τοῦτο δὲ ἔλεγεν', sound: 'TOO-to de E-le-ghen', gloss: 'he said this', note: 'ἔλεγεν is imperfect, main verb', href: '/lexicon/G3004' },
          { form: 'ποίῳ θανάτῳ ἤμελλεν ἀποθνῄσκειν', sound: 'POY-o tha-NA-to AY-mel-len a-poth-NAY-skin', gloss: 'by what kind of death he was going to die', note: 'ἀποθνῄσκειν is an infinitive', href: '/lexicon/G599' },
        ],
      },
    ],
    checks: [
      { prompt: 'Is τί εἴπω a statement or a question?', answer: 'A question: \'what shall I say?\' The subjunctive does not state a fact.' },
      { prompt: 'In 12:32, which word is the main verb, and what is ὑψωθῶ doing?', answer: 'ἑλκύσω, \'I will draw,\' is the main verb. ὑψωθῶ stands inside ἐάν and is not the main verb.' },
      { prompt: 'What is the difference between ἐδόξασα and δοξάσω in 12:28?', answer: 'ἐδόξασα is aorist, \'I have glorified\'; δοξάσω is future, \'I will glorify.\'' },
    ],
  }
}

function sonsOfLight(): CourseLesson {
  return {
    slug: 'sons-of-light',
    title: 'Sons of light',
    aim: 'Read the command περιπατεῖτε with two ἵνα clauses that give purpose.',
    practices: ['Find the command in 12:35 and in 12:36.', 'Say what each ἵνα clause gives.'],
    passage: { reference: 'John 12:34–36', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'Command plus purpose',
        body: 'περιπατεῖτε is a present command, \'walk.\' The ἵνα μή clause that follows gives the purpose: ἵνα μὴ σκοτία ὑμᾶς καταλάβῃ, \'so that darkness may not overtake you.\' καταλάβῃ is inside ἵνα μή, not the main verb. In 12:36 the purpose is positive: ἵνα υἱοὶ φωτὸς γένησθε, \'that you may become sons of light.\'',
      },
    ],
    steps: [
      {
        title: 'Walk while you have the light',
        body: 'Jesus tells them the light is with them a little longer. Then comes the command περιπατεῖτε, \'walk,\' while you have the light. The ἵνα μή clause states the purpose of walking: darkness will not overtake you.',
        lines: [
          { form: 'περιπατεῖτε ὡς τὸ φῶς ἔχετε', sound: 'pe-ree-pa-TEE-te hos to FOS E-khe-te', gloss: 'walk while you have the light', note: 'περιπατεῖτε is the command', href: '/lexicon/G4043' },
          { form: 'ἵνα μὴ σκοτία ὑμᾶς καταλάβῃ', sound: 'HEE-na may sko-TEE-a hoo-MAS ka-ta-LA-bay', gloss: 'so that darkness may not overtake you', note: 'καταλάβῃ is inside ἵνα μή, not the main verb', href: '/lexicon/G2443' },
        ],
      },
      {
        title: 'Believe and become',
        body: 'The second command is πιστεύετε, \'believe,\' in the light. Its ἵνα clause gives purpose: that you may become sons of light. γένησθε is inside that clause, not the main verb.',
        lines: [
          { form: 'πιστεύετε εἰς τὸ φῶς', sound: 'pee-STYOO-e-te ice to FOS', gloss: 'believe in the light', note: 'πιστεύετε is the command', href: '/lexicon/G4100' },
          { form: 'ἵνα υἱοὶ φωτὸς γένησθε', sound: 'HEE-na hwee-OY fo-TOS GHE-nays-the', gloss: 'that you may become sons of light', note: 'purpose; γένησθε is not the main verb', href: '/lexicon/G1096' },
        ],
      },
      {
        title: 'He hid himself',
        body: 'After these words Jesus departed. ἐκρύβη is aorist. The Greek form is passive, \'was hidden,\' and your English reads \'hid himself.\' Both describe the same act; the Greek does not use a middle form here.',
        lines: [
          { form: 'ταῦτα ἐλάλησεν Ἰησοῦς', sound: 'TOW-ta e-LA-lay-sen ee-ay-SOOS', gloss: 'Jesus said these things', note: 'ἐλάλησεν is aorist, main verb', href: '/lexicon/G2980' },
          { form: 'ἀπελθὼν ἐκρύβη ἀπ᾽ αὐτῶν', sound: 'a-pel-THON e-KROO-bay ap ow-TON', gloss: 'he departed and hid himself from them', note: 'ἐκρύβη is passive in form: was hidden', href: '/lexicon/G2928' },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the command in 12:35, and what does the ἵνα μή clause give?', answer: 'περιπατεῖτε, \'walk.\' The ἵνα μή clause gives purpose: so that darkness may not overtake you.' },
      { prompt: 'In 12:36, is γένησθε the main verb?', answer: 'No. It stands inside ἵνα, which gives purpose: that you may become sons of light. The command is πιστεύετε.' },
      { prompt: 'How does ἐκρύβη differ from the reader’s English?', answer: 'The Greek form is passive, was hidden. The reader’s English is hid himself.' },
    ],
  }
}

function soManySigns(): CourseLesson {
  return {
    slug: 'so-many-signs',
    title: 'So many signs',
    aim: 'Read a genitive absolute and see that it is not the main verb of the sentence.',
    practices: ['Find the main verb after the genitive absolute in 12:37.', 'Say what the ἵνα clauses in 12:38 and 12:42 give.'],
    passage: { reference: 'John 12:37–43', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'The genitive absolute',
        body: 'A participle with its noun in the genitive can stand apart from the main clause: Τοσαῦτα δὲ αὐτοῦ σημεῖα πεποιηκότος, \'though he had done so many signs.\' πεποιηκότος is not the main verb. The main verb follows: οὐκ ἐπίστευον, \'they were not believing,\' which your English gives as \'they still did not believe.\'',
      },
    ],
    steps: [
      {
        title: 'Signs, yet no belief',
        body: 'The genitive absolute sets the scene: so many signs had been done before them. The main clause then states the response. ἐπίστευον is imperfect, \'they were not believing.\' The reader\'s English is \'they still did not believe.\'',
        lines: [
          { form: 'Τοσαῦτα δὲ αὐτοῦ σημεῖα πεποιηκότος', sound: 'to-SOW-ta de ow-TOO say-MEE-a pe-poy-ay-KO-tos', gloss: 'though he had done so many signs', note: 'genitive absolute; πεποιηκότος is not the main verb', href: '/lexicon/G4160' },
          { form: 'ἔμπροσθεν αὐτῶν οὐκ ἐπίστευον εἰς αὐτόν', sound: 'EM-pros-then ow-TON ook e-PEE-styoo-on ice ow-TON', gloss: 'they were not believing in him', note: 'ἐπίστευον is imperfect, the main verb. The reader’s English is they still did not believe.', href: '/lexicon/G4100' },
        ],
      },
      {
        title: 'So that the word might be fulfilled',
        body: 'The ἵνα clause in 12:38 gives purpose: so that the word of Isaiah might be fulfilled. πληρωθῇ is inside that clause, not the main verb. The quotation that follows is part of the fulfillment.',
        lines: [
          { form: 'ἵνα ὁ λόγος Ἠσαΐου τοῦ προφήτου πληρωθῇ', sound: 'HEE-na ho LO-gos ay-SAI-oo too pro-FAY-too play-roh-THAY', gloss: 'so that the word of the prophet Isaiah might be fulfilled', note: 'purpose; πληρωθῇ is not the main verb', href: '/lexicon/G4137' },
        ],
      },
      {
        title: 'Blinded and not confessing',
        body: 'In 12:40 the ἵνα μή clause gives negative purpose: lest they see. ἴδωσιν and the verbs with it are not the main verb; τετύφλωκεν, perfect, \'he has blinded,\' is. In 12:42 the authorities believed but did not confess. ὡμολόγουν is imperfect, and the ἵνα μή clause gives their purpose: so that they would not be put out of the synagogue.',
        lines: [
          { form: 'τετύφλωκεν αὐτῶν τοὺς ὀφθαλμοὺς', sound: 'te-TOO-flo-ken ow-TON tooce o-fthal-MOOCE', gloss: 'he has blinded their eyes', note: 'τετύφλωκεν is perfect, main verb', href: '/lexicon/G5186' },
          { form: 'οὐχ ὡμολόγουν', sound: 'ookh ho-mo-LO-goon', gloss: 'they did not confess', note: 'imperfect', href: '/lexicon/G3670' },
          { form: 'ἵνα μὴ ἀποσυνάγωγοι γένωνται', sound: 'HEE-na may a-po-soo-NA-go-goy GHE-non-tahee', gloss: 'so that they would not be put out of the synagogue', note: 'purpose; γένωνται is not the main verb', href: '/lexicon/G1096' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 12:37, what is the main verb, and what is πεποιηκότος doing?', answer: 'οὐκ ἐπίστευον, \'they were not believing,\' is the main verb. πεποιηκότος is a genitive participle in a genitive absolute, not the main verb.' },
      { prompt: 'What does the ἵνα clause in 12:38 give?', answer: 'Purpose: so that the word of the prophet Isaiah might be fulfilled.' },
      { prompt: 'In 12:42, why did they not confess, and which verb is imperfect?', answer: 'The ἵνα μή clause gives purpose: so that they would not be put out of the synagogue. ὡμολόγουν, \'they did not confess,\' is imperfect.' },
    ],
  }
}

function theWordWillJudge(): CourseLesson {
  return {
    slug: 'the-word-will-judge',
    title: 'The word will judge',
    aim: 'Read the future κρινεῖ and distinguish purpose ἵνα clauses from the main verbs.',
    practices: ['Find the main verb in 12:47 and in 12:49.', 'Read κρινεῖ as future, will judge.'],
    passage: { reference: 'John 12:44–50', href: john12 },
    status: 'ready',
    notes: [
      {
        title: 'The future κρινεῖ',
        body: 'κρινεῖ is future: \'will judge.\' In 12:48 the subject is ὁ λόγος, the word Jesus has spoken, and ἐκεῖνος points back to it: that word will judge him on the last day. The present κρίνω in 12:47 is a different form and a different claim.',
      },
    ],
    steps: [
      {
        title: 'Not to judge but to save',
        body: 'In 12:47 both ἵνα clauses give purpose. ἦλθον is the main verb, \'I came.\' κρίνω and σώσω stand inside the ἵνα clauses and are not the main verb. The point is the purpose of his coming: not to judge the world but to save it.',
        lines: [
          { form: 'οὐ γὰρ ἦλθον ἵνα κρίνω τὸν κόσμον', sound: 'oo gar AYL-thon HEE-na KREE-no ton KOS-mon', gloss: 'for I did not come to judge the world', note: 'ἦλθον is the main verb; κρίνω is inside ἵνα', href: '/lexicon/G2064' },
          { form: 'ἀλλ᾽ ἵνα σώσω τὸν κόσμον', sound: 'all HEE-na SO-so ton KOS-mon', gloss: 'but to save the world', note: 'purpose; σώσω is not the main verb', href: '/lexicon/G4982' },
        ],
      },
      {
        title: 'The word will judge',
        body: 'The one who rejects Jesus has a judge already. The word that Jesus spoke is that judge. κρινεῖ is future, \'will judge,\' and it is the main verb of the claim.',
        lines: [
          { form: 'ἔχει τὸν κρίνοντα αὐτόν', sound: 'E-khee ton KREE-non-ta ow-TON', gloss: 'has a judge', note: 'κρίνοντα is a participle', href: '/lexicon/G2919' },
          { form: 'ὁ λόγος ὃν ἐλάλησα ἐκεῖνος κρινεῖ αὐτὸν', sound: 'ho LO-gos HON e-LA-lay-sa e-KEE-nos kree-NEE ow-TON', gloss: 'the word that I have spoken will judge him', note: 'κρινεῖ is future, the main verb, will judge. ἐλάλησα is inside the relative ὃν, not the main verb.', href: '/lexicon/G2919' },
        ],
      },
      {
        title: 'As the Father has told me',
        body: 'Jesus denies speaking ἐξ ἐμαυτοῦ, \'from myself,\' which your English gives as \'on my own authority.\' The main verb is δέδωκεν, perfect, \'has given.\' εἴπω and λαλήσω stand inside τί, \'what to say and what to speak,\' and are not the main verb. In 12:50, εἴρηκεν is perfect inside καθώς, and λαλῶ is the main verb, \'so I speak.\'',
        lines: [
          { form: 'ἐγὼ ἐξ ἐμαυτοῦ οὐκ ἐλάλησα', sound: 'e-GO ex e-mow-TOO ook e-LA-lay-sa', gloss: 'I have not spoken on my own authority', note: 'ἐξ ἐμαυτοῦ, from myself', href: '/lexicon/G1537' },
          { form: 'ἐντολὴν δέδωκεν τί εἴπω καὶ τί λαλήσω', sound: 'en-to-LAYN DE-do-ken tee EE-po kahee tee la-LAY-so', gloss: 'he has given me a commandment—what to say and what to speak', note: 'δέδωκεν is perfect, the main verb, has given. εἴπω and λαλήσω are inside τί, not the main verb.', href: '/lexicon/G1325' },
          { form: 'καθὼς εἴρηκέν μοι ὁ πατήρ οὕτως λαλῶ', sound: 'ka-THOCE EE-ray-ken moy ho pa-TAYR HOO-toce la-LO', gloss: 'I say as the Father has told me', note: 'λαλῶ is the main verb, I speak. εἴρηκεν is perfect inside καθώς, as he has told me. It is not the main verb.', href: '/lexicon/G2980' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 12:47, what is the main verb, and what are κρίνω and σώσω?', answer: 'ἦλθον, \'I came,\' is the main verb. κρίνω and σώσω stand inside purpose ἵνα clauses.' },
      { prompt: 'What does κρινεῖ mean, and who is its subject in 12:48?', answer: '\'Will judge,\' future. The subject is ὁ λόγος, the word Jesus has spoken.' },
      { prompt: 'How does the reader’s English render ἐξ ἐμαυτοῦ?', answer: 'On my own authority. The Greek is from myself.' },
    ],
  }
}

function heBeganToWash(): CourseLesson {
  return {
    slug: 'he-began-to-wash',
    title: 'He began to wash their feet',
    aim: 'Read John 13:1–5 and see that ἤρξατο, not the infinitive after it, carries the main verb.',
    practices: ['Find ἤρξατο in verse 5 and say which verb it governs.', 'In verse 1, name the main verb of the sentence and the verb inside ὅτι.'],
    passage: { reference: 'John 13:1–5', href: john13 },
    status: 'ready',
    notes: [
      {
        title: 'ἤρξατο with an infinitive',
        body: 'When ἤρξατο is followed by an infinitive, the infinitive supplies the action and ἤρξατο is the main verb: ἤρξατο νίπτειν, he began to wash. So νίπτειν is not the main verb; ἤρξατο is.',
      },
    ],
    steps: [
      {
        title: 'The hour and the love',
        body: 'Verse 1 opens with a participle, εἰδώς, knowing, and then gives the main verb ἠγάπησεν, he loved. Inside ὅτι, ἦλθεν is not the main verb. The ἵνα clause tells what the hour is for, to depart to the Father; it is not purpose.',
        lines: [
          { form: 'εἰδὼς ὁ Ἰησοῦς', sound: 'ee-DOCE ho ee-ay-SOOS', gloss: 'Jesus, knowing', note: 'participle, not main verb', href: '/lexicon/G1492' },
          { form: 'ὅτι ἦλθεν αὐτοῦ ἡ ὥρα', sound: 'HO-tee AYL-then ow-TOO hay HO-ra', gloss: 'that his hour had come', note: 'ἦλθεν is aorist, inside ὅτι. The reader’s English is had come.', href: '/lexicon/G2064' },
          { form: 'ἵνα μεταβῇ ἐκ τοῦ κόσμου τούτου', sound: 'HEE-na me-ta-BAY ek too KOS-moo TOO-too', gloss: 'to depart out of this world', note: 'tells what the hour is for', href: '/lexicon/G3327' },
          { form: 'εἰς τέλος ἠγάπησεν αὐτούς', sound: 'ice TE-los ay-GA-pay-sen ow-TOOCE', gloss: 'he loved them to the end', note: 'ἠγάπησεν is the main verb', href: '/lexicon/G25' },
        ],
      },
      {
        title: 'Supper taking place',
        body: 'Verse 2 has no finite main verb. δείπνου γινομένου and βεβληκότος are genitive participles: supper taking place, the devil having already put it into the heart. The ἵνα clause gives the aim of that act, that Judas should betray him; παραδοῖ is not a main verb.',
        lines: [
          { form: 'καὶ δείπνου γινομένου', sound: 'kahee DEE-pnoo ghee-no-ME-noo', gloss: 'and during supper', note: 'genitive participle', href: '/lexicon/G1096' },
          { form: 'τοῦ διαβόλου ἤδη βεβληκότος', sound: 'too dee-a-BO-loo AY-day be-blay-KO-tos', gloss: 'the devil having already put', note: 'genitive participle', href: '/lexicon/G906' },
          { form: 'ἵνα παραδοῖ αὐτὸν Ἰούδας', sound: 'HEE-na pa-ra-DOY ow-TON ee-OO-das', gloss: 'that Judas should betray him', note: 'This ἵνα tells the aim of what the devil had put in the heart. παραδοῖ is not a main verb. This verse has none.', href: '/lexicon/G3860' },
        ],
      },
      {
        title: 'He rose and began',
        body: 'The present verbs ἐγείρεται, τίθησιν, and βάλλει read as past in English: rose, laid aside, poured. Then ἤρξατο takes two infinitives, νίπτειν and ἐκμάσσειν. ἤρξατο is the main verb; the infinitives are not.',
        lines: [
          { form: 'ἐγείρεται ἐκ τοῦ δείπνου', sound: 'e-GHEE-re-tahee ek too DEE-pnoo', gloss: 'he rose from supper', note: 'present form, past sense', href: '/lexicon/G1453' },
          { form: 'τίθησιν τὰ ἱμάτια', sound: 'TEE-thay-sin ta hee-MA-tee-a', gloss: 'he laid aside his outer garments', note: 'τίθησιν is present. The reader’s English is laid aside.', href: '/lexicon/G5087' },
          { form: 'βάλλει ὕδωρ εἰς τὸν νιπτῆρα', sound: 'BAL-lee HOO-dor ice ton nip-TAY-ra', gloss: 'he poured water into a basin', note: 'βάλλει is present. The reader’s English is poured.', href: '/lexicon/G906' },
          { form: 'ἤρξατο νίπτειν τοὺς πόδας', sound: 'AYR-xa-to NIP-tin tooce PO-das', gloss: 'he began to wash the feet', note: 'ἤρξατο is main, νίπτειν is not', href: '/lexicon/G757' },
        ],
      },
    ],
    checks: [
      { prompt: 'In ἤρξατο νίπτειν, which word is the main verb?', answer: 'ἤρξατο, he began. νίπτειν is an infinitive.' },
      { prompt: 'In verse 1, what does the ἵνα clause with μεταβῇ tell?', answer: 'What the hour is for: to depart to the Father. It is not purpose.' },
      { prompt: 'Why does verse 2 have no main verb?', answer: 'Both verbs, γινομένου and βεβληκότος, are genitive participles.' },
    ],
  }
}

function theOneWhoHasBathed(): CourseLesson {
  return {
    slug: 'the-one-who-has-bathed',
    title: 'The one who has bathed',
    aim: 'Read John 13:6–11 and recognize the perfect participle ὁ λελουμένος as a description of the person.',
    practices: ['Find ὁ λελουμένος in verse 10 and say what it describes.', 'In verse 8, name the main verb of Jesus\' answer and the verb inside ἐάν.'],
    passage: { reference: 'John 13:6–11', href: john13 },
    status: 'ready',
    notes: [
      {
        title: 'The perfect participle ὁ λελουμένος',
        body: 'The perfect participle with the article names a person by what has already happened to them: ὁ λελουμένος, the one who has bathed. It is not a main verb; in verse 10 the main verb is ἔχει, he has.',
      },
    ],
    steps: [
      {
        title: 'Do you wash my feet?',
        body: 'Peter\'s question has νίπτεις as its verb, you wash. Jesus answers with a relative clause, ὃ ἐγὼ ποιῶ, what I am doing; ποιῶ is not the main verb there. The main verbs are οἶδας, you do not know, and γνώσῃ, you will know, which the reader\'s English gives as you will understand.',
        lines: [
          { form: 'σύ μου νίπτεις τοὺς πόδας', sound: 'soo moo NIP-tice tooce PO-das', gloss: 'do you wash my feet', note: 'νίπτεις is the verb', href: '/lexicon/G3538' },
          { form: 'ὃ ἐγὼ ποιῶ', sound: 'ho e-GO poy-O', gloss: 'what I am doing', note: 'relative clause', href: '/lexicon/G4160' },
          { form: 'οὐκ οἶδας ἄρτι', sound: 'ook OY-das AR-tee', gloss: 'you do not know now', href: '/lexicon/G1492' },
          { form: 'γνώσῃ δὲ μετὰ ταῦτα', sound: 'GNO-say de me-TA TOW-ta', gloss: 'but you will understand afterward', href: '/lexicon/G1097' },
        ],
      },
      {
        title: 'Never wash my feet',
        body: 'Peter says οὐ μὴ νίψῃς, you shall never wash, a subjunctive after οὐ μή. Jesus answers with ἐάν: ἐὰν μὴ νίψω σε, if I do not wash you. There νίψω is inside ἐάν, and the main verb is ἔχεις, you have no share with me.',
        lines: [
          { form: 'οὐ μὴ νίψῃς μου τοὺς πόδας', sound: 'oo may NIPS-ace moo tooce PO-das', gloss: 'you shall never wash my feet', note: 'subjunctive after οὐ μή', href: '/lexicon/G3538' },
          { form: 'ἐὰν μὴ νίψω σε', sound: 'e-AN may NIPS-o se', gloss: 'if I do not wash you', note: 'νίψω inside ἐάν', href: '/lexicon/G3538' },
          { form: 'οὐκ ἔχεις μέρος μετ᾽ ἐμοῦ', sound: 'ook E-khice ME-ros met e-MOO', gloss: 'you have no share with me', note: 'ἔχεις is main', href: '/lexicon/G2192' },
        ],
      },
      {
        title: 'The one who has bathed',
        body: 'Jesus answers with the perfect participle ὁ λελουμένος, the one who has bathed. The main verb is ἔχει with χρείαν, he has a need; νίψασθαι is an infinitive, to wash. The point is that such a person is clean, and Jesus adds that not all of them are.',
        lines: [
          { form: 'ὁ λελουμένος', sound: 'ho le-loo-ME-nos', gloss: 'the one who has bathed', note: 'perfect participle', href: '/lexicon/G3068' },
          { form: 'οὐκ ἔχει χρείαν', sound: 'ook E-khee KHREE-an', gloss: 'he does not have a need', note: 'ἔχει is main', href: '/lexicon/G2192' },
          { form: 'εἰ μὴ τοὺς πόδας νίψασθαι', sound: 'ee may tooce PO-das NIPS-as-thahee', gloss: 'except to wash the feet', note: 'νίψασθαι is an infinitive, not the main verb. The reader’s English is except for his feet.', href: '/lexicon/G3538' },
          { form: 'ἔστιν καθαρὸς ὅλος', sound: 'ES-tin ka-tha-ROS HO-los', gloss: 'he is completely clean', href: '/lexicon/G3650' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ὁ λελουμένος mean, and is it a main verb?', answer: 'The one who has bathed. It is a perfect participle, not a main verb.' },
      { prompt: 'In ἐὰν μὴ νίψω σε, which verb is the main verb of the sentence?', answer: 'ἔχεις, you have. νίψω is inside ἐάν.' },
      { prompt: 'In verse 7, what are the two main verbs?', answer: 'οἶδας, you do not know, and γνώσῃ, you will understand.' },
    ],
  }
}

function youAlsoOught(): CourseLesson {
  return {
    slug: 'you-also-ought',
    title: 'You also ought',
    aim: 'Read John 13:12–17 and see ὀφείλετε with an infinitive as the main verb of obligation.',
    practices: ['Find ὀφείλετε in verse 14 and say which infinitive it governs.', 'In verse 15, name the main verb and the verb inside ἵνα.'],
    passage: { reference: 'John 13:12–17', href: john13 },
    status: 'ready',
    notes: [
      {
        title: 'ὀφείλετε with the infinitive',
        body: 'ὀφείλετε means you ought, and the infinitive after it names the action owed: ὀφείλετε ἀλλήλων νίπτειν τοὺς πόδας, you ought to wash one another\'s feet. νίπτειν is not the main verb; ὀφείλετε is. ἀλλήλων is genitive, one another\'s.',
      },
    ],
    steps: [
      {
        title: 'Do you understand?',
        body: 'Verse 12 begins with ὅτε, when; the verbs inside that clause, ἔνιψεν and ἔλαβεν, are not the main verb. The main verb is εἶπεν, he said. Then γινώσκετε is a question, Do you understand, and πεποίηκα is perfect inside τί, what I have done.',
        lines: [
          { form: 'Ὅτε οὖν ἔνιψεν τοὺς πόδας αὐτῶν', sound: 'HO-te oon E-nips-en tooce PO-das ow-TON', gloss: 'when he had washed their feet', note: 'verb inside ὅτε', href: '/lexicon/G3538' },
          { form: 'πάλιν εἶπεν αὐτοῖς', sound: 'PA-lin EE-pen ow-TOICE', gloss: 'he said to them again', note: 'εἶπεν is main', href: '/lexicon/G2036' },
          { form: 'γινώσκετε τί πεποίηκα ὑμῖν', sound: 'ghee-NO-ske-te tee pe-POY-ay-ka hoo-MIN', gloss: 'Do you understand what I have done to you', note: 'question; πεποίηκα perfect', href: '/lexicon/G4160' },
        ],
      },
      {
        title: 'You ought to wash',
        body: 'The condition εἰ ... ἔνιψα sets up the obligation. The main verb is ὀφείλετε, you ought, and the infinitive νίπτειν gives the action. ἀλλήλων is genitive, one another\'s.',
        lines: [
          { form: 'εἰ οὖν ἐγὼ ἔνιψα ὑμῶν τοὺς πόδας', sound: 'ee oon e-GO E-nips-a hoo-MON tooce PO-das', gloss: 'if I then have washed your feet', href: '/lexicon/G3538' },
          { form: 'καὶ ὑμεῖς ὀφείλετε', sound: 'kahee hoo-MICE o-FEE-le-te', gloss: 'you also ought', note: 'main verb', href: '/lexicon/G3784' },
          { form: 'ἀλλήλων νίπτειν τοὺς πόδας', sound: 'al-LAY-lon NIP-tin tooce PO-das', gloss: 'to wash one another\'s feet', note: 'ἀλλήλων genitive; νίπτειν infinitive', href: '/lexicon/G240' },
        ],
      },
      {
        title: 'An example given',
        body: 'Here ἵνα with ποιῆτε is purpose, so that you also should do. ποιῆτε is not the main verb; ἔδωκα is, I have given. In verse 16, μείζων takes the genitive τοῦ κυρίου, greater than his lord.',
        lines: [
          { form: 'ὑπόδειγμα γὰρ ἔδωκα ὑμῖν', sound: 'hoo-PO-dig-ma gar E-do-ka hoo-MIN', gloss: 'for I have given you an example', note: 'ἔδωκα is main', href: '/lexicon/G1325' },
          { form: 'ἵνα καθὼς ἐγὼ ἐποίησα ὑμῖν', sound: 'HEE-na ka-THOCE e-GO e-POY-ay-sa hoo-MIN', gloss: 'that just as I did to you', note: 'purpose', href: '/lexicon/G4160' },
          { form: 'καὶ ὑμεῖς ποιῆτε', sound: 'kahee hoo-MICE poy-AY-te', gloss: 'you also should do', note: 'verb inside ἵνα', href: '/lexicon/G4160' },
          { form: 'οὐκ ἔστιν δοῦλος μείζων τοῦ κυρίου αὐτοῦ', sound: 'ook ES-tin DOO-los MEE-dzon too koo-REE-oo ow-TOO', gloss: 'a servant is not greater than his master', note: 'τοῦ κυρίου genitive', href: '/lexicon/G2962' },
        ],
      },
    ],
    checks: [
      { prompt: 'In ὀφείλετε ἀλλήλων νίπτειν, which word is the main verb?', answer: 'ὀφείλετε, you ought. νίπτειν is an infinitive.' },
      { prompt: 'What case is ἀλλήλων, and how do you render it?', answer: 'Genitive: one another\'s.' },
      { prompt: 'In verse 15, is ἵνα ... ποιῆτε purpose or content?', answer: 'Purpose: so that you also should do.' },
    ],
  }
}

function beforeItTakesPlace(): CourseLesson {
  return {
    slug: 'before-it-takes-place',
    title: 'Before it takes place',
    aim: 'Read John 13:18–20 and see πρό with the genitive articular infinitive marking time before an event.',
    practices: ['Find πρὸ τοῦ γενέσθαι in verse 19 and say what event it points to.', 'In verse 19, name the main verb and the verb inside ἵνα.'],
    passage: { reference: 'John 13:18–20', href: john13 },
    status: 'ready',
    notes: [
      {
        title: 'πρὸ τοῦ with the infinitive',
        body: 'πρό takes the genitive, and with the articular infinitive it means before: πρὸ τοῦ γενέσθαι, before it takes place. γενέσθαι is an infinitive, not the main verb; the main verb of the sentence is λέγω, I am telling.',
      },
    ],
    steps: [
      {
        title: 'Not of all of you',
        body: 'Jesus says οὐ περὶ πάντων ὑμῶν λέγω, I am not speaking of all of you; λέγω is the main verb. The ἵνα clause with πληρωθῇ is purpose, so that the Scripture may be fulfilled. Inside the quotation, ἐπῆρεν is the verb of the quoted line, not the main verb of λέγω.',
        lines: [
          { form: 'οὐ περὶ πάντων ὑμῶν λέγω', sound: 'oo pe-REE PAN-ton hoo-MON LE-go', gloss: 'I am not speaking of all of you', note: 'λέγω is main', href: '/lexicon/G3004' },
          { form: 'ἀλλ᾽ ἵνα ἡ γραφὴ πληρωθῇ', sound: 'all HEE-na hay gra-FAY play-ro-THAY', gloss: 'but so that the Scripture may be fulfilled', note: 'purpose', href: '/lexicon/G4137' },
          { form: 'ὁ τρώγων μου τὸν ἄρτον', sound: 'ho TRO-gon moo ton AR-ton', gloss: 'he who eats my bread', href: '/lexicon/G5176' },
          { form: 'ἐπῆρεν ἐπ᾽ ἐμὲ τὴν πτέρναν αὐτοῦ', sound: 'e-PAY-ren ep e-ME tayn PTER-nan ow-TOO', gloss: 'has lifted his heel against me', note: 'verb of the quotation', href: '/lexicon/G1869' },
        ],
      },
      {
        title: 'Before it takes place',
        body: 'The phrase πρὸ τοῦ γενέσθαι means before it takes place; γενέσθαι is an infinitive. The main verb is λέγω, I am telling you now. The ἵνα clause with πιστεύσητε is purpose, that you may believe, and ὅταν γένηται is when it happens.',
        lines: [
          { form: 'Ἀπ᾽ ἄρτι λέγω ὑμῖν', sound: 'ap AR-tee LE-go hoo-MIN', gloss: 'I am telling you now', note: 'λέγω is main', href: '/lexicon/G3004' },
          { form: 'πρὸ τοῦ γενέσθαι', sound: 'PRO too ghe-NES-thahee', gloss: 'before it takes place', note: 'πρό with genitive infinitive', href: '/lexicon/G1096' },
          { form: 'ἵνα πιστεύσητε ὅταν γένηται', sound: 'HEE-na pee-STYOO-say-te HO-tan GHE-nay-tahee', gloss: 'that you may believe when it happens', note: 'purpose; γένηται inside ὅταν', href: '/lexicon/G3752' },
          { form: 'ὅτι ἐγώ εἰμι', sound: 'HO-tee e-GO ee-MEE', gloss: 'that I am', note: 'This is the content of believing. The reader’s English adds he: that I am he.' },
        ],
      },
      {
        title: 'Whoever receives',
        body: 'Verse 20 has no ἵνα or πρό. The participles ὁ λαμβάνων and ὁ πέμψαντά με describe the people, and the main verbs are λαμβάνει, receives. The saying is symmetrical: receiving the sent one is receiving the sender.',
        lines: [
          { form: 'ὁ λαμβάνων ἄν τινα πέμψω', sound: 'ho lam-BA-non an TEE-na PEM-pso', gloss: 'whoever receives one I send', note: 'λαμβάνων is a participle, the one who receives. πέμψω is inside ἄν τινα, not the main verb. λαμβάνει is.', href: '/lexicon/G3992' },
          { form: 'ἐμὲ λαμβάνει', sound: 'e-ME lam-BA-nee', gloss: 'receives me', note: 'λαμβάνει is main', href: '/lexicon/G2983' },
          { form: 'ὁ δὲ ἐμὲ λαμβάνων', sound: 'ho de e-ME lam-BA-non', gloss: 'and whoever receives me', href: '/lexicon/G2983' },
          { form: 'λαμβάνει τὸν πέμψαντά με', sound: 'lam-BA-nee ton PEM-psan-ta me', gloss: 'receives the one who sent me', href: '/lexicon/G3992' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does πρὸ τοῦ γενέσθαι mean, and what is γενέσθαι?', answer: 'Before it takes place. γενέσθαι is an infinitive, not a main verb.' },
      { prompt: 'In verse 19, is ἵνα πιστεύσητε purpose or content?', answer: 'Purpose: that you may believe.' },
      { prompt: 'In verse 18, what is the main verb, and what is ἐπῆρεν?', answer: 'λέγω is the main verb; ἐπῆρεν is the verb of the quoted Scripture.' },
    ],
  }
}

function whatYouDoDoQuickly(): CourseLesson {
  return {
    slug: 'what-you-do-do-quickly',
    title: 'What you are going to do, do quickly',
    aim: 'Read John 13:21–30 and recognize the optative εἴη with ἄν and the command ποίησον inside a relative clause.',
    practices: ['Match each Greek form to its gloss before reading the verse line.', 'Find the main verb in each verse line and name the clause that holds the other verb.'],
    passage: { reference: 'John 13:21–30', href: john13 },
    status: 'ready',
    notes: [
      {
        title: 'τίς ἂν εἴη and ὃ ποιεῖς ποίησον',
        body: 'With ἄν, the optative εἴη asks an open question: τίς ἂν εἴη, who it might be. εἴη is not the main verb; νεύει is present, he motions, though the reader\'s English is motioned. In ὃ ποιεῖς ποίησον, what you are doing, do quickly, ποιεῖς sits inside the relative ὃ and is not the main verb; ποίησον is the command. The reader\'s English is What you are going to do, do quickly.',
      },
    ],
    steps: [
      {
        title: 'The troubled spirit',
        body: 'Jesus is troubled and speaks. παραδώσει is future inside ὅτι, one of you will betray me; it is not the main verb of εἶπεν. The main verbs are ἐταράχθη and εἶπεν.',
        lines: [
          { form: 'ἐταράχθη τῷ πνεύματι', sound: 'e-ta-RA-khthay to PNYOO-ma-tee', gloss: 'was troubled in spirit', href: '/lexicon/G5015' },
          { form: 'ὅτι εἷς ἐξ ὑμῶν παραδώσει με', sound: 'HO-tee HICE ex hoo-MON pa-ra-DO-see me', gloss: 'that one of you will betray me', note: 'παραδώσει is future inside ὅτι.', href: '/lexicon/G3860' },
        ],
      },
      {
        title: 'Who it might be',
        body: 'The disciples look at one another, uncertain of whom he speaks. Peter motions to the beloved disciple to ask. νεύει is present, he motions; the reader\'s English is motioned. τίς ἂν εἴη is the question, who it might be; εἴη is optative with ἄν and is not the main verb.',
        lines: [
          { form: 'ἀπορούμενοι περὶ τίνος λέγει', sound: 'a-po-ROO-me-noy pe-REE TEE-nos LE-ghee', gloss: 'uncertain of whom he was speaking', note: 'ἀπορούμενοι is a participle, uncertain. λέγει is not a main verb here. The reader’s English is of whom he was speaking.', href: '/lexicon/G3004' },
          { form: 'νεύει οὖν τούτῳ Σίμων Πέτρος', sound: 'NYOO-ee oon TOO-to SEE-mon PE-tros', gloss: 'so Simon Peter motioned to him', note: 'νεύει is present, the main verb of this sentence. The reader’s English is motioned.', href: '/lexicon/G3506' },
          { form: 'τίς ἂν εἴη περὶ οὗ λέγει', sound: 'tis an EE-ay pe-REE HOO LE-ghee', gloss: 'who it might be of whom he speaks', note: 'εἴη is optative with ἄν, not the main verb.', href: '/lexicon/G3004' },
        ],
      },
      {
        title: 'Do quickly',
        body: 'Jesus answers and gives the morsel to Judas. Then he says, ὃ ποιεῖς ποίησον. ποιεῖς is inside the relative ὃ, not the main verb; ποίησον is the command. The reader\'s English is What you are going to do, do quickly.',
        lines: [
          { form: 'ὃ ποιεῖς ποίησον τάχιον', sound: 'ho poy-ICE POY-ay-son TA-khee-on', gloss: 'what you are doing, do quickly', note: 'The reader\'s English is What you are going to do, do quickly.', href: '/lexicon/G4160' },
          { form: 'ἐξῆλθεν εὐθύς', sound: 'ex-AYL-then yoo-THOOS', gloss: 'he went out immediately', href: '/lexicon/G1831' },
          { form: 'τινὲς γὰρ ἐδόκουν', sound: 'tee-NES gar e-DO-koon', gloss: 'for some thought', note: 'ἐδόκουν is the main verb, they thought.', href: '/lexicon/G1380' },
          { form: 'τοῖς πτωχοῖς ἵνα τι δῷ', sound: 'toice pto-KHOICE HEE-na tee DO', gloss: 'that he might give something to the poor', note: 'This ἵνα is purpose. δῷ is not the main verb. ἐδόκουν is.', href: '/lexicon/G1325' },
        ],
      },
    ],
    checks: [
      { prompt: 'In τίς ἂν εἴη, is εἴη the main verb?', answer: 'No. It is optative with ἄν in a question, who it might be; νεύει is the main verb of that sentence.' },
      { prompt: 'In ὃ ποιεῖς ποίησον, which form is the command?', answer: 'ποίησον, do. ποιεῖς is inside the relative ὃ.' },
      { prompt: 'In 13:29, what does ἵνα τι δῷ express?', answer: 'Purpose, that he should give something. δῷ is not the main verb; ἐδόκουν, they thought, is.' },
    ],
  }
}

function aNewCommandment(): CourseLesson {
  return {
    slug: 'a-new-commandment',
    title: 'A new commandment',
    aim: 'Read John 13:31–35 and see that ἵνα after a commandment gives the content of the command, not its purpose.',
    practices: ['Read each ἵνα clause and say what it tells you to do.', 'Name the main verb of each verse line before reading the gloss.'],
    passage: { reference: 'John 13:31–35', href: john13 },
    status: 'ready',
    notes: [
      {
        title: 'ἵνα after a commandment',
        body: 'When ἵνα follows a command or a giving of a command, it tells the content of that command. Ἐντολὴν καινὴν δίδωμι ὑμῖν ἵνα ἀγαπᾶτε ἀλλήλους means a new commandment I give to you, that you love one another. δίδωμι is the main verb; ἀγαπᾶτε is inside ἵνα and is not the main verb. The second ἵνα καὶ ὑμεῖς ἀγαπᾶτε also tells what they are to do, not a purpose.',
      },
    ],
    steps: [
      {
        title: 'Now glorified',
        body: 'Jesus speaks after Judas goes out. ἐδοξάσθη is aorist, was glorified; the reader\'s English is Now is the Son of Man glorified. Say both. In the next verse, δοξάσει is future, will glorify, and is the main verb of that claim; ἐδοξάσθη there sits inside εἰ.',
        lines: [
          { form: 'νῦν ἐδοξάσθη ὁ υἱὸς τοῦ ἀνθρώπου', sound: 'noon e-dox-AS-thay ho hwee-OS too an-THRO-poo', gloss: 'now the Son of Man was glorified', note: 'The reader\'s English is Now is the Son of Man glorified.', href: '/lexicon/G1392' },
          { form: 'ὁ θεὸς δοξάσει αὐτὸν ἐν αὐτῷ', sound: 'ho the-OS dox-A-see ow-TON en ow-TO', gloss: 'God will glorify him in himself', note: 'δοξάσει is future, the main verb.', href: '/lexicon/G1392' },
        ],
      },
      {
        title: 'A new commandment',
        body: 'Jesus calls them little children and gives a commandment. δίδωμι is the main verb. ἵνα ἀγαπᾶτε ἀλλήλους tells the content of the command: that you love one another. ἀγαπᾶτε is inside ἵνα, not the main verb. The second ἵνα clause likewise tells what they are to do.',
        lines: [
          { form: 'Ἐντολὴν καινὴν δίδωμι ὑμῖν', sound: 'en-to-LAYN kahee-NAYN DEE-do-mee hoo-MIN', gloss: 'a new commandment I give to you', href: '/lexicon/G1325' },
          { form: 'ἵνα ἀγαπᾶτε ἀλλήλους', sound: 'HEE-na a-ga-PA-te al-LAY-looce', gloss: 'that you love one another', note: 'ἵνα gives the content of the command, not purpose.', href: '/lexicon/G2443' },
        ],
      },
      {
        title: 'By this all will know',
        body: 'The disciples\' love marks them out. γνώσονται is future, they will know, and is the main verb. ἔχητε is inside ἐάν, if you have; ἐστε is inside ὅτι, that you are my disciples.',
        lines: [
          { form: 'ἐν τούτῳ γνώσονται πάντες', sound: 'en TOO-to GNO-son-tahee PAN-tes', gloss: 'by this all people will know', note: 'γνώσονται is future, the main verb.', href: '/lexicon/G1097' },
          { form: 'ἐὰν ἀγάπην ἔχητε ἐν ἀλλήλοις', sound: 'e-AN a-GA-payn E-khay-te en al-LAY-loice', gloss: 'if you have love for one another', note: 'ἔχητε is inside ἐάν.', href: '/lexicon/G2192' },
          { form: 'καθὼς ἠγάπησα ὑμᾶς ἵνα καὶ ὑμεῖς ἀγαπᾶτε ἀλλήλους', sound: 'ka-THOCE ay-GA-pay-sa hoo-MAS HEE-na kahee hoo-MICE a-ga-PA-te al-LAY-looce', gloss: 'just as I loved you, you also are to love one another', note: 'This ἵνα also tells what they are to do. It is not purpose. ἀγαπᾶτε is not the main verb. ἠγάπησα is inside καθώς.', href: '/lexicon/G25' },
        ],
      },
    ],
    checks: [
      { prompt: 'In Ἐντολὴν καινὴν δίδωμι ὑμῖν ἵνα ἀγαπᾶτε ἀλλήλους, is ἵνα purpose?', answer: 'No. It gives the content of the command: that you love one another.' },
      { prompt: 'Which form is the main verb of 13:34?', answer: 'δίδωμι, I give. ἀγαπᾶτε is inside ἵνα.' },
      { prompt: 'In 13:35, which form is the main verb, and what is inside ἐάν?', answer: 'γνώσονται, they will know, is the main verb; ἔχητε is inside ἐάν.' },
    ],
  }
}

function theRooster(): CourseLesson {
  return {
    slug: 'the-rooster',
    title: 'The rooster will not crow',
    aim: 'Read John 13:36–38 and handle ἕως οὗ with the subjunctive, plus the future θήσω and the infinitive ἀκολουθῆσαι.',
    practices: ['Read the οὐ μή clause and say what ἕως οὗ introduces.', 'Distinguish the future θήσω from the question θήσεις.'],
    passage: { reference: 'John 13:36–38', href: john13 },
    status: 'ready',
    notes: [
      {
        title: 'ἕως οὗ, until',
        body: 'ἕως οὗ means until and takes a subjunctive: οὐ μὴ ἀλέκτωρ φωνήσῃ ἕως οὗ ἀρνήσῃ με τρίς, the rooster will not crow until you have denied me three times. φωνήσῃ is subjunctive after οὐ μή; ἀρνήσῃ is inside ἕως οὗ and is not the main verb of that denial. The reader\'s English is until you have denied me three times.',
      },
    ],
    steps: [
      {
        title: 'Where are you going',
        body: 'Peter asks where Jesus is going. ἀκολουθῆσαι is an infinitive after δύνασαι, you are not able to follow; it is not the main verb. ἀκολουθήσεις is future, you will follow.',
        lines: [
          { form: 'κύριε ποῦ ὑπάγεις', sound: 'KOO-ree-e POO hoo-PA-ghice', gloss: 'Lord, where are you going', href: '/lexicon/G5217' },
          { form: 'οὐ δύνασαί μοι νῦν ἀκολουθῆσαι', sound: 'oo DOO-na-sahee moy noon a-ko-loo-THAY-sahee', gloss: 'you are not able to follow me now', note: 'ἀκολουθῆσαι is an infinitive after δύνασαι.', href: '/lexicon/G190' },
        ],
      },
      {
        title: 'I will lay down my life',
        body: 'Peter offers his life. θήσω is future, I will lay down. ὑπὲρ σοῦ is for you, genitive. In the next verse θήσεις is a question, will you lay down your life for me?',
        lines: [
          { form: 'τὴν ψυχήν μου ὑπὲρ σοῦ θήσω', sound: 'tayn psoo-KHAYN moo hoo-PER soo THAY-so', gloss: 'I will lay down my life for you', note: 'θήσω is future; ὑπὲρ σοῦ is for you, genitive.', href: '/lexicon/G5228' },
          { form: 'τὴν ψυχήν σου ὑπὲρ ἐμοῦ θήσεις', sound: 'tayn psoo-KHAYN soo hoo-PER e-MOO THAY-sice', gloss: 'will you lay down your life for me', note: 'θήσεις is a question.', href: '/lexicon/G5087' },
        ],
      },
      {
        title: 'Until you have denied',
        body: 'Jesus answers with the saying about the rooster. φωνήσῃ is subjunctive after οὐ μή. ἀρνήσῃ is inside ἕως οὗ, not the main verb. The reader\'s English is until you have denied me three times.',
        lines: [
          { form: 'οὐ μὴ ἀλέκτωρ φωνήσῃ', sound: 'oo may a-LE-ktor fo-NAY-say', gloss: 'the rooster will not crow', note: 'φωνήσῃ is subjunctive after οὐ μή.', href: '/lexicon/G5455' },
          { form: 'ἕως οὗ ἀρνήσῃ με τρίς', sound: 'HE-os HOO ar-NAY-say me TRIS', gloss: 'until you have denied me three times', note: 'ἀρνήσῃ is inside ἕως οὗ, not the main verb.', href: '/lexicon/G2193' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἕως οὗ introduce, and what mood follows it here?', answer: 'Until, with the subjunctive ἀρνήσῃ: until you have denied me three times.' },
      { prompt: 'In 13:37, is ἀκολουθῆσαι the main verb?', answer: 'No. It is an infinitive after δύνασαι, you are not able to follow now.' },
      { prompt: 'How do θήσω and θήσεις differ?', answer: 'θήσω is future, I will lay down; θήσεις is a question, will you lay down?' },
    ],
  }
}

function letNotYourHeart(): CourseLesson {
  return {
    slug: 'let-not-your-heart',
    title: 'Let not your heart be troubled',
    aim: 'Read John 14:1–4 and recognize a third-person command with μή.',
    practices: ['Find the two commands in 14:1 and say what each one tells the hearer to do.', 'In 14:2, decide which verb is the main verb and which verb sits inside ὅτι.'],
    passage: { reference: 'John 14:1–4', href: john14 },
    status: 'ready',
    notes: [
      {
        title: 'A command about the heart',
        body: 'In μὴ ταρασσέσθω ὑμῶν ἡ καρδία the verb ταρασσέσθω is a third-person command: let not your heart be troubled. It does not say the heart is troubled; it tells the heart not to become troubled. The same verse has πιστεύετε, a command, believe.',
      },
    ],
    steps: [
      {
        title: 'Two commands at the start',
        body: 'Jesus opens with a negative command about the heart and a positive command about believing. The negative command uses μή with a third-person verb. The positive command is second person plural.',
        lines: [
          { form: 'Μὴ ταρασσέσθω ὑμῶν ἡ καρδία', sound: 'may ta-ras-SES-tho hoo-MON hay kar-DEE-a', gloss: 'Let not your heart be troubled', note: 'ταρασσέσθω is a command, not a statement.', href: '/lexicon/G5015' },
          { form: 'πιστεύετε εἰς τὸν θεὸν', sound: 'pee-STYOO-e-te ice ton the-ON', gloss: 'believe in God', note: 'πιστεύετε is a command.', href: '/lexicon/G4100' },
        ],
      },
      {
        title: 'What he would have said',
        body: 'In 14:2 the clause εἰ δὲ μή means if it were not so. The verb εἶπον ἂν is would I have told. Inside ὅτι, πορεύομαι reports what he would have said; it is not the main verb of the sentence. The infinitive ἑτοιμάσαι means to prepare.',
        lines: [
          { form: 'εἰ δὲ μή', sound: 'ee de may', gloss: 'if it were not so', href: '/lexicon/G1487' },
          { form: 'εἶπον ἂν ὑμῖν', sound: 'EE-pon an hoo-MIN', gloss: 'would I have told you', href: '/lexicon/G2036' },
          { form: 'ὅτι πορεύομαι ἑτοιμάσαι τόπον ὑμῖν', sound: 'HO-tee po-RYOO-o-mahee he-toy-MA-sahee TO-pon hoo-MIN', gloss: 'that I go to prepare a place for you', note: 'πορεύομαι is inside ὅτι; ἑτοιμάσαι is an infinitive.', href: '/lexicon/G4198' },
        ],
      },
      {
        title: 'If I go, I will take you',
        body: 'In 14:3, πορευθῶ and ἑτοιμάσω stand inside ἐάν. The future παραλήμψομαι, I will take you, is the main verb. The clause ἵνα ... ἦτε gives purpose, so that you may be there also; ἦτε is not the main verb.',
        lines: [
          { form: 'ἐὰν πορευθῶ καὶ ἑτοιμάσω τόπον ὑμῖν', sound: 'e-AN po-ryoo-THO kahee he-toy-MA-so TO-pon hoo-MIN', gloss: 'if I go and prepare a place for you', note: 'Both verbs are inside ἐάν.', href: '/lexicon/G2090' },
          { form: 'παραλήμψομαι ὑμᾶς', sound: 'pa-ra-LAYM-pso-mahee hoo-MAS', gloss: 'I will take you', note: 'Future, the main verb.', href: '/lexicon/G3880' },
          { form: 'ἵνα ὅπου εἰμὶ ἐγὼ καὶ ὑμεῖς ἦτε', sound: 'HEE-na HO-poo ee-MEE e-GO kahee hoo-MICE AY-te', gloss: 'that where I am you may be also', note: 'Purpose; ἦτε is not the main verb.', href: '/lexicon/G3699' },
        ],
      },
    ],
    checks: [
      { prompt: 'In μὴ ταρασσέσθω ὑμῶν ἡ καρδία, is the verb a command or a statement?', answer: 'A command: let not your heart be troubled.' },
      { prompt: 'In 14:2, what does εἶπον ἂν ὑμῖν mean?', answer: 'Would I have told you.' },
      { prompt: 'In 14:3, which verb is the main verb, and what does it mean?', answer: 'παραλήμψομαι, I will take you.' },
    ],
  }
}

function iAmTheWay(): CourseLesson {
  return {
    slug: 'i-am-the-way',
    title: 'I am the way',
    aim: 'Read John 14:5–7 and recognize εἰ μή, except.',
    practices: ['In 14:6, find the main verb of the sentence and the phrase that means except through me.', 'In 14:7, note which verb is inside εἰ and which verb is the main verb of the result.'],
    passage: { reference: 'John 14:5–7', href: john14 },
    status: 'ready',
    notes: [
      {
        title: 'εἰ μή means except',
        body: 'In οὐδεὶς ἔρχεται πρὸς τὸν πατέρα εἰ μὴ δι᾽ ἐμοῦ the phrase εἰ μή means except: no one comes to the Father except through me. ἔρχεται is the main verb. Do not read εἰ μή here as a condition, if not.',
      },
    ],
    steps: [
      {
        title: 'We do not know where you go',
        body: 'Thomas asks a question with two verbs. οἴδαμεν means we do not know, and it is the main verb of the first question. δυνάμεθα, can we, is the main verb of the second; the infinitive εἰδέναι, to know, depends on it.',
        lines: [
          { form: 'οὐκ οἴδαμεν ποῦ ὑπάγεις', sound: 'ook OY-da-men POO hoo-PA-ghice', gloss: 'we do not know where you are going', href: '/lexicon/G5217' },
          { form: 'πῶς δυνάμεθα τὴν ὁδὸν εἰδέναι', sound: 'POS doo-NA-me-tha tayn ho-DON ee-DE-nahee', gloss: 'how can we know the way', note: 'δυνάμεθα is the main verb; εἰδέναι is an infinitive.', href: '/lexicon/G1410' },
        ],
      },
      {
        title: 'I am the way',
        body: 'Jesus answers with εἰμί as the main verb, followed by three nouns. Then he adds a sentence with ἔρχεται as its main verb. The phrase εἰ μὴ δι᾽ ἐμοῦ means except through me.',
        lines: [
          { form: 'ἐγώ εἰμι ἡ ὁδὸς καὶ ἡ ἀλήθεια καὶ ἡ ζωή', sound: 'e-GO ee-MEE hay ho-DOS kahee hay a-LAY-thee-a kahee hay dzo-AY', gloss: 'I am the way, and the truth, and the life', note: 'εἰμί is the main verb.', href: '/lexicon/G2222' },
          { form: 'οὐδεὶς ἔρχεται πρὸς τὸν πατέρα εἰ μὴ δι᾽ ἐμοῦ', sound: 'oo-DICE ER-khe-tahee pros ton pa-TE-ra ee may dee e-MOO', gloss: 'no one comes to the Father except through me', note: 'εἰ μή means except.', href: '/lexicon/G1487' },
        ],
      },
      {
        title: 'If you have known me',
        body: 'The Greek of 14:7 reads εἰ ἐγνώκατέ με καὶ τὸν πατέρα μου γνώσεσθε. ἐγνώκατε is perfect, inside εἰ: if you have known me. γνώσεσθε is future, you will know, and it is the main verb of the result. Your English reads If you had known me, you would have known my Father also. Keep both senses in view, and do not call γνώσεσθε a past tense.',
        lines: [
          { form: 'εἰ ἐγνώκατέ με', sound: 'ee eg-NO-ka-te me', gloss: 'if you have known me', note: 'ἐγνώκατε is perfect, inside εἰ: if you have known me. The reader’s English is if you had known me.', href: '/lexicon/G1487' },
          { form: 'καὶ τὸν πατέρα μου γνώσεσθε', sound: 'kahee ton pa-TE-ra moo GNO-ses-the', gloss: 'you will also know my Father', note: 'γνώσεσθε is future, you will know. It is the main verb of the result. The reader’s English is you would have known.', href: '/lexicon/G1097' },
          { form: 'ἀπ᾽ ἄρτι γινώσκετε αὐτὸν καὶ ἑωράκατε αὐτόν', sound: 'ap AR-tee ghee-NO-ske-te ow-TON kahee he-o-RA-ka-te ow-TON', gloss: 'from now on you know him and have seen him', href: '/lexicon/G3708' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does εἰ μή mean in 14:6?', answer: 'Except.' },
      { prompt: 'In 14:6, which verb is the main verb of οὐδεὶς ἔρχεται πρὸς τὸν πατέρα;', answer: 'ἔρχεται, comes.' },
      { prompt: 'In 14:7, is γνώσεσθε a past tense?', answer: 'No. It is future, you will know. The reader’s English is you would have known.' },
    ],
  }
}

function whoeverHasSeenMe(): CourseLesson {
  return {
    slug: 'whoever-has-seen-me',
    title: 'Whoever has seen me',
    aim: 'Read John 14:8–14 and recognize the perfect participle with a perfect main verb.',
    practices: ['In 14:9, find the participle and the main verb that share the same root.', 'In 14:13, decide which verb is purpose and which verb is the main verb.'],
    passage: { reference: 'John 14:8–14', href: john14 },
    status: 'ready',
    notes: [
      {
        title: 'The one who has seen',
        body: 'In ὁ ἑωρακὼς ἐμὲ ἑώρακεν τὸν πατέρα the participle ὁ ἑωρακώς means the one who has seen, and ἑώρακεν is the main verb, has seen. The participle is not the main verb. Both are perfect, so the seeing is pictured as complete and standing.',
      },
    ],
    steps: [
      {
        title: 'Show us the Father',
        body: 'Philip gives a command, δεῖξον, show. The verb ἀρκεῖ, it is enough, follows. Neither is a statement about the past.',
        lines: [
          { form: 'κύριε δεῖξον ἡμῖν τὸν πατέρα', sound: 'KOO-ree-e DIX-on hay-MIN ton pa-TE-ra', gloss: 'Lord, show us the Father', note: 'δεῖξον is a command.', href: '/lexicon/G1166' },
          { form: 'καὶ ἀρκεῖ ἡμῖν', sound: 'kahee ar-KEE hay-MIN', gloss: 'and it is enough for us', href: '/lexicon/G714' },
        ],
      },
      {
        title: 'Whoever has seen me',
        body: 'Jesus asks how Philip can still say show us the Father. The participle ὁ ἑωρακώς is the subject, and ἑώρακεν is the main verb. The two share the same root and the same perfect form.',
        lines: [
          { form: 'ὁ ἑωρακὼς ἐμὲ ἑώρακεν τὸν πατέρα', sound: 'ho he-o-ra-KOCE e-ME he-O-ra-ken ton pa-TE-ra', gloss: 'the one who has seen me has seen the Father', note: 'Participle plus main verb, both perfect.', href: '/lexicon/G3708' },
          { form: 'πῶς σὺ λέγεις δεῖξον ἡμῖν τὸν πατέρα', sound: 'POS soo LE-ghice DIX-on hay-MIN ton pa-TE-ra', gloss: 'how can you say, Show us the Father', href: '/lexicon/G1166' },
        ],
      },
      {
        title: 'Whatever you ask',
        body: 'In 14:10, ἐστιν sits inside ὅτι, so it is not the main verb of πιστεύεις. λαλῶ is the main verb of I do not speak from myself. In 14:13, αἰτήσητε is inside ὅ τι ἄν, whatever you ask. ποιήσω, I will do, is the main verb, and ἵνα δοξασθῇ gives purpose, that the Father may be glorified.',
        lines: [
          { form: 'οὐ πιστεύεις ὅτι ἐγὼ ἐν τῷ πατρὶ καὶ ὁ πατὴρ ἐν ἐμοί ἐστιν', sound: 'oo pee-STYOO-ice HO-tee e-GO en to pa-TREE kahee ho pa-TAYR en e-MOY ES-tin', gloss: 'Do you not believe that I am in the Father and the Father is in me', note: 'ἐστιν is inside ὅτι, not the main verb. The reader’s English also supplies am for the first half: that I am in the Father.', href: '/lexicon/G4100' },
          { form: 'ὅ τι ἂν αἰτήσητε ἐν τῷ ὀνόματί μου τοῦτο ποιήσω', sound: 'ho tee an ahee-TAY-say-te en to o-NO-ma-tee moo TOO-to poy-AY-so', gloss: 'whatever you ask in my name, this I will do', note: 'αἰτήσητε is inside ὅ τι ἄν; ποιήσω is main.', href: '/lexicon/G3739' },
          { form: 'ἵνα δοξασθῇ ὁ πατὴρ ἐν τῷ υἱῷ', sound: 'HEE-na dox-as-THAY ho pa-TAYR en to hwee-O', gloss: 'that the Father may be glorified in the Son', note: 'Purpose; δοξασθῇ is not the main verb.', href: '/lexicon/G1392' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 14:9, which word is the main verb: ὁ ἑωρακώς or ἑώρακεν?', answer: 'ἑώρακεν, has seen.' },
      { prompt: 'In 14:13, what does ἵνα δοξασθῇ express?', answer: 'Purpose: that the Father may be glorified.' },
      { prompt: 'In 14:10, is ἐστιν the main verb of πιστεύεις;', answer: 'No, it is inside ὅτι.' },
    ],
  }
}

function anotherHelper(): CourseLesson {
  return {
    slug: 'another-helper',
    title: 'Another Helper',
    aim: 'Read John 14:15–21 and recognize the future passive ἀγαπηθήσεται.',
    practices: ['In 14:21, find the future passive verb and the phrase that names who loves.', 'In 14:16, decide which verb is purpose and which verb is the main verb.'],
    passage: { reference: 'John 14:15–21', href: john14 },
    status: 'ready',
    notes: [
      {
        title: 'He will be loved',
        body: 'In ἀγαπηθήσεται ὑπὸ τοῦ πατρός μου the verb ἀγαπηθήσεται is future passive: he will be loved. The phrase ὑπὸ τοῦ πατρός μου, by my Father, names the one who loves; τοῦ πατρός is genitive after ὑπό.',
      },
    ],
    steps: [
      {
        title: 'If you love me',
        body: 'In 14:15, ἀγαπᾶτε stands inside ἐάν. The future τηρήσετε, you will keep, is the main verb. In 14:16, δώσει, he will give, is the main verb, and ἵνα ... ᾖ gives purpose, that he may be with you forever.',
        lines: [
          { form: 'Ἐὰν ἀγαπᾶτέ με', sound: 'e-AN a-ga-PA-te me', gloss: 'If you love me', note: 'Inside ἐάν.', href: '/lexicon/G25' },
          { form: 'τὰς ἐντολὰς τὰς ἐμὰς τηρήσετε', sound: 'tas en-to-LAS tas e-MAS tay-RAY-se-te', gloss: 'you will keep my commandments', note: 'Future, the main verb.', href: '/lexicon/G5083' },
          { form: 'ἄλλον παράκλητον δώσει ὑμῖν', sound: 'AL-lon pa-RA-klay-ton DO-see hoo-MIN', gloss: 'he will give you another Helper', note: 'δώσει is future, the main verb of this promise.', href: '/lexicon/G1325' },
          { form: 'ἵνα μεθ᾽ ὑμῶν εἰς τὸν αἰῶνα ᾖ', sound: 'HEE-na meth hoo-MON ice ton ahee-O-na AY', gloss: 'that he may be with you forever', note: 'Purpose; ᾖ is not the main verb.', href: '/lexicon/G165' },
        ],
      },
      {
        title: 'Whom the world cannot receive',
        body: 'In 14:17, δύναται is the verb of the relative clause ὃ ... ὁ κόσμος οὐ δύναται λαβεῖν, whom the world cannot receive. The infinitive λαβεῖν depends on it. The verbs inside ὅτι, θεωρεῖ and γινώσκει, are not the main verb.',
        lines: [
          { form: 'ὃ ὁ κόσμος οὐ δύναται λαβεῖν', sound: 'ho ho KOS-mos oo DOO-na-tahee la-BIN', gloss: 'whom the world cannot receive', note: 'δύναται is the verb of the relative clause; λαβεῖν is an infinitive.', href: '/lexicon/G1410' },
          { form: 'ὅτι παρ᾽ ὑμῖν μένει καὶ ἐν ὑμῖν ἔσται', sound: 'HO-tee par hoo-MIN ME-nee kahee en hoo-MIN E-stahee', gloss: 'for he dwells with you and will be in you', note: 'Both verbs are inside ὅτι. μένει is present, dwells. ἔσται is future, will be.', href: '/lexicon/G3306' },
        ],
      },
      {
        title: 'Because I live',
        body: 'In 14:19, ζῶ is inside ὅτι, because I live. The future ζήσετε, you will live, is the main verb of the result. In 14:21, the participle ὁ ἀγαπῶν is the subject, and ἀγαπηθήσεται is the future passive main verb.',
        lines: [
          { form: 'ὅτι ἐγὼ ζῶ καὶ ὑμεῖς ζήσετε', sound: 'HO-tee e-GO DZO kahee hoo-MICE DZAY-se-te', gloss: 'because I live, you also will live', note: 'ζῶ is inside ὅτι; ζήσετε is future.', href: '/lexicon/G2198' },
          { form: 'ὁ δὲ ἀγαπῶν με ἀγαπηθήσεται ὑπὸ τοῦ πατρός μου', sound: 'ho de a-ga-PON me a-ga-pay-THAY-se-tahee hoo-PO too pa-TROS moo', gloss: 'he who loves me will be loved by my Father', note: 'ἀγαπηθήσεται is future passive; τοῦ πατρός is genitive after ὑπό.', href: '/lexicon/G25' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does ἀγαπηθήσεται mean?', answer: 'He will be loved.' },
      { prompt: 'In 14:21, what case is τοῦ πατρός after ὑπό?', answer: 'Genitive.' },
      { prompt: 'In 14:16, which verb is the main verb?', answer: 'δώσει, he will give.' },
    ],
  }
}

function peaceILeave(): CourseLesson {
  return {
    slug: 'peace-i-leave',
    title: 'Peace I leave with you',
    aim: 'Read John 14:22–31 and recognize μηδέ adding a second command.',
    practices: ['In 14:27, find the two commands and the word that joins them.', 'In 14:29, decide which verb is purpose and which verb is the main verb.'],
    passage: { reference: 'John 14:22–31', href: john14 },
    status: 'ready',
    notes: [
      {
        title: 'Neither let it be afraid',
        body: 'In μὴ ταρασσέσθω ὑμῶν ἡ καρδία μηδὲ δειλιάτω both verbs are commands. μηδέ joins the second command to the first: let not your heart be troubled, neither let it be afraid. δειλιάτω is a command, not a statement about fear.',
      },
    ],
    steps: [
      {
        title: 'Peace I leave with you',
        body: 'Jesus gives peace and then repeats the negative command from 14:1, adding a second command with μηδέ. The two commands are parallel.',
        lines: [
          { form: 'Εἰρήνην ἀφίημι ὑμῖν εἰρήνην τὴν ἐμὴν δίδωμι ὑμῖν', sound: 'ee-RAY-nayn a-FEE-ay-mee hoo-MIN ee-RAY-nayn tayn e-MAYN DEE-do-mee hoo-MIN', gloss: 'Peace I leave with you; my peace I give to you', href: '/lexicon/G1325' },
          { form: 'μὴ ταρασσέσθω ὑμῶν ἡ καρδία μηδὲ δειλιάτω', sound: 'may ta-ras-SES-tho hoo-MON hay kar-DEE-a may-DE dee-lee-A-to', gloss: 'Let not your heart be troubled, neither let it be afraid', note: 'Two commands joined by μηδέ.', href: '/lexicon/G1168' },
        ],
      },
      {
        title: 'If you loved me',
        body: 'In 14:28, ἠγαπᾶτε is inside εἰ, and ἐχάρητε with ἄν is the verb of the result: if you loved me, you would have rejoiced. The verb πορεύομαι sits inside ὅτι. The phrase μείζων μού means greater than I; μού is genitive.',
        lines: [
          { form: 'εἰ ἠγαπᾶτέ με ἐχάρητε ἂν', sound: 'ee ay-ga-PA-te me e-KHA-ray-te an', gloss: 'if you loved me, you would have rejoiced', note: 'ἠγαπᾶτε is inside εἰ; ἐχάρητε ἄν is the result.', href: '/lexicon/G1487' },
          { form: 'ὅτι ὁ πατὴρ μείζων μού ἐστιν', sound: 'HO-tee ho pa-TAYR MEE-dzon moo ES-tin', gloss: 'for the Father is greater than I', note: 'μού is genitive.', href: '/lexicon/G3173' },
        ],
      },
      {
        title: 'Before it takes place',
        body: 'In 14:29, πρὶν γενέσθαι means before it takes place; γενέσθαι is an infinitive, not the main verb. εἴρηκα, I have told, is perfect and is the main verb. ἵνα ... πιστεύσητε gives purpose, so that you may believe. In 14:31, ἵνα γνῷ gives purpose, so that the world may know; ποιῶ is the main verb, and ἐγείρεσθε and ἄγωμεν are commands.',
        lines: [
          { form: 'εἴρηκα ὑμῖν πρὶν γενέσθαι', sound: 'EE-ray-ka hoo-MIN PRIN ghe-NES-thahee', gloss: 'I have told you before it takes place', note: 'εἴρηκα is perfect, the main verb; γενέσθαι is an infinitive.', href: '/lexicon/G2046' },
          { form: 'ἵνα ὅταν γένηται πιστεύσητε', sound: 'HEE-na HO-tan GHE-nay-tahee pee-STYOO-say-te', gloss: 'so that when it does take place you may believe', note: 'Purpose; πιστεύσητε is not the main verb.', href: '/lexicon/G4100' },
          { form: 'ἵνα γνῷ ὁ κόσμος ὅτι ἀγαπῶ τὸν πατέρα', sound: 'HEE-na GNO ho KOS-mos HO-tee a-ga-PO ton pa-TE-ra', gloss: 'so that the world may know that I love the Father', note: 'This ἵνα is purpose. γνῷ is not the main verb. ἀγαπῶ is inside ὅτι.', href: '/lexicon/G25' },
          { form: 'καθὼς ἐνετείλατό μοι ὁ πατήρ οὕτως ποιῶ', sound: 'ka-THOCE e-ne-TEE-la-to moy ho pa-TAYR HOO-toce poy-O', gloss: 'as the Father has commanded me, so I do', note: 'ποιῶ is the main verb of this clause.', href: '/lexicon/G4160' },
          { form: 'ἐγείρεσθε ἄγωμεν ἐντεῦθεν', sound: 'e-GHEE-res-the A-go-men en-TYOO-then', gloss: 'Rise, let us go from here', note: 'Two commands.', href: '/lexicon/G71' },
        ],
      },
    ],
    checks: [
      { prompt: 'In 14:27, what does μηδέ join?', answer: 'A second command: neither let it be afraid.' },
      { prompt: 'In 14:29, which verb is the main verb?', answer: 'εἴρηκα, I have told.' },
      { prompt: 'In 14:31, what does ἵνα γνῷ express?', answer: 'Purpose: so that the world may know.' },
    ],
  }
}

export const johnSceneLessons: CourseLesson[] = [
  cameToBe(),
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
  heDidNotEntrust(),
  bornFromAbove(),
  bornOfWater(),
  theSerpentLifted(),
  godLovedTheWorld(),
  lovedTheDarkness(),
  heMustIncrease(),
  theOneWhoBelieves(),
  weariedFromTheJourney(),
  giveMeADrink(),
  iWhoSpeakToYou(),
  comeSeeAMan(),
  myFood(),
  saviorOfTheWorld(),
  noHonorAtHome(),
  yourSonLives(),
  doYouWantToBeWell(),
  itIsNotLawful(),
  nothingOfHimself(),
  hasPassedFromDeath(),
  theWorksBearWitness(),
  youSearchTheScriptures(),
  fiveBarleyLoaves(),
  doNotBeAfraid(),
  theWorkOfGod(),
  iAmTheBread(),
  loseNothing(),
  theBreadFromHeaven(),
  whoeverFeeds(),
  toWhomShallWeGo(),
  myTimeHasNotCome(),
  notPublicly(),
  ifAnyoneWills(),
  whereHeComesFrom(),
  aLittleLonger(),
  ifAnyoneThirsts(),
  noOneEverSpoke(),
  sinNoMore(),
  lightOfTheWorld(),
  dieInYourSins(),
  theTruthWillFreeYou(),
  ofYourFather(),
  beforeAbraham(),
  goAndWash(),
  iAmTheMan(),
  heIsAProphet(),
  heIsOfAge(),
  oneThingIKnow(),
  ifHeWereNot(),
  doYouBelieve(),
  theSheepHear(),
  iAmTheDoor(),
  theGoodShepherd(),
  canADemonOpen(),
  iAndTheFather(),
  believeTheWorks(),
  notUntoDeath(),
  letUsGoAgain(),
  heHadSpoken(),
  fourDays(),
  iAmTheResurrection(),
  jesusWept(),
  lazarusComeOut(),
  everyoneWillBelieve(),
  itIsBetter(),
  noLongerOpenly(),
  threeHundredDenarii(),
  toSeeLazarus(),
  fearNot(),
  heHadDoneThisSign(),
  letHimFollow(),
  whatShallISay(),
  sonsOfLight(),
  soManySigns(),
  theWordWillJudge(),
  heBeganToWash(),
  theOneWhoHasBathed(),
  youAlsoOught(),
  beforeItTakesPlace(),
  whatYouDoDoQuickly(),
  aNewCommandment(),
  theRooster(),
  letNotYourHeart(),
  iAmTheWay(),
  whoeverHasSeenMe(),
  anotherHelper(),
  peaceILeave(),
  ...johnEndLessons,
]


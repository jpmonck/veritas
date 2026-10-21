import { johnSceneLessons } from './latin-john'
import { johnRestLessons } from './latin-john-rest'
import { johnEndLessons } from './latin-john-end'
import { johnAfterNineLessons } from './latin-john-rest'
import { lukeReaderLessons } from './latin-luke'
import { latinLukeNextLessons } from './latin-luke-next'
import { latinLukeMoreLessons } from './latin-luke-more'
import { latinLukeMore2Lessons } from './latin-luke-more2'
import { latinLukeMore3Lessons } from './latin-luke-more3'
import { latinLukeMore4Lessons } from './latin-luke-more4'
import { latinLukeMore5Lessons } from './latin-luke-more5'
import { latinLukeMore6Lessons } from './latin-luke-more6'
import { latinActsLessons } from './latin-acts'
import { latinActsMoreLessons } from './latin-acts-more'
import { latinActsMore2Lessons } from './latin-acts-more2'
import { latinActsMore3Lessons } from './latin-acts-more3'
import { latinSyntaxLessons } from './latin-syntax'
import { latinExegesisLessons } from './latin-exegesis'
import { latinCorpusLessons } from './latin-corpus'
import { latinResearchLessons } from './latin-research'
import { latinWorkbenchLessons } from './latin-workbench'
import { latinExpansionSyntaxLessons } from './latin-expansion-syntax'
import { latinExpansionExegesisLessons } from './latin-expansion-exegesis'
import { latinExpansionCorpusLessons } from './latin-expansion-corpus'
import { latinExpansionResearchLessons } from './latin-expansion-research'
import { latinExpansionWorkbenchLessons } from './latin-expansion-workbench'
import { languageStages } from './stages'
import type { CourseLesson, LanguageCourse } from './types'

const readJohn = '/word/read?book=John&chapter=1&translation=VUL'

export const latinCourse: LanguageCourse = {
  id: 'latin',
  name: 'Learn Latin',
  description: 'Ecclesiastical Latin for reading the Clementine Vulgate aloud, with the sounds used in the Western church.',
  direction: 'ltr',
  script: 'latin',
  pathNote: 'Six stages. Reader is open. Syntax, Exegesis, Corpus, Research, and Workbench can be practiced. Research asks whether, in Clementine John, the verb before ut tells you if that ut is purpose or content. Workbench opens Clementine Mark 1–4 and asks one question of the line. Latin is a bridge, not the original of John, of Luke, or of Mark.',
  stages: languageStages(
    [
      'Clementine John, then Luke 1–2',
      'Sentences of John, one construction at a time',
      'What the Clementine wording of John makes precise beside the English gloss',
      'Three constructions followed through Clementine John. Latin is a bridge, not the original.',
      'In Clementine John, does the verb before ut tell you whether ut is purpose or content?',
      'Clementine Mark 1–4. One question on the line. Latin is a bridge, not the original of Mark.',
    ],
    'Read John 1:1 in the Vulgate aloud.',
  ),
  opening: {
    script: 'In principio erat Verbum',
    sound: 'in preen-chee-pee-o eh-rat ver-boom',
    gloss: 'In the beginning was the Word.',
    reference: 'John 1:1',
    href: readJohn,
    words: [
      { form: 'In', sound: 'in', gloss: 'in' },
      { form: 'principio', sound: 'preen-chee-pee-o', gloss: 'the beginning' },
      { form: 'erat', sound: 'eh-rat', gloss: 'was' },
      { form: 'Verbum', sound: 'ver-boom', gloss: 'the Word' },
    ],
  },
  lessons: [
    {
      slug: 'alphabet',
      title: 'Letters and ecclesiastical sound',
      aim: 'Read the Latin alphabet with the sounds of church Latin, especially c, g, and v.',
      practices: ['Say caelum as cheh-loom', 'Keep g hard in gloria', 'Read the opening of John 1:1'],
      status: 'ready',
      notes: [
        {
          title: 'The letters you know',
          body: 'The Vulgate uses the Latin alphabet. J and W are not separate letters here. What changes is the sound, above all c and g before e or i.',
        },
        {
          title: 'Ecclesiastical pronunciation',
          body: 'This is the Italianate pronunciation used for the liturgy and for reading the Vulgate. Classical Latin sounds different, and a later lesson can set the two side by side.',
        },
      ],
      letters: [
        { id: 'a', glyph: 'A a', forms: 'A a', name: 'A', sound: 'ah, as in father', note: 'The pair ae is a single sound, eh, as in caelum.', example: 'anima', exampleSound: 'ah-nee-mah', exampleGloss: 'soul' },
        { id: 'b', glyph: 'B b', forms: 'B b', name: 'B', sound: 'b, as in boy', example: 'bonus', exampleSound: 'bo-noos', exampleGloss: 'good' },
        { id: 'c', glyph: 'C c', forms: 'C c', name: 'C', sound: 'k, or ch before e, i, ae, oe', note: 'caelum begins with ch because ae counts as e.', example: 'caelum', exampleSound: 'cheh-loom', exampleGloss: 'heaven' },
        { id: 'd', glyph: 'D d', forms: 'D d', name: 'D', sound: 'd, as in dog', example: 'Deus', exampleSound: 'deh-oos', exampleGloss: 'God' },
        { id: 'e', glyph: 'E e', forms: 'E e', name: 'E', sound: 'eh, as in met', example: 'erat', exampleSound: 'eh-rat', exampleGloss: 'was' },
        { id: 'f', glyph: 'F f', forms: 'F f', name: 'F', sound: 'f, as in faith', example: 'fides', exampleSound: 'fee-des', exampleGloss: 'faith' },
        { id: 'g', glyph: 'G g', forms: 'G g', name: 'G', sound: 'g, or a soft g before e, i, ae, oe', note: 'gloria keeps a hard g, because l follows.', example: 'gloria', exampleSound: 'glo-ree-ah', exampleGloss: 'glory' },
        { id: 'h', glyph: 'H h', forms: 'H h', name: 'H', sound: 'silent, or a light breath', example: 'homo', exampleSound: 'o-mo', exampleGloss: 'a human being' },
        { id: 'i', glyph: 'I i', forms: 'I i', name: 'I', sound: 'ee, or y before a vowel', note: 'The later letter J is this same letter when it is a consonant.', example: 'in', exampleSound: 'in', exampleGloss: 'in' },
        { id: 'k', glyph: 'K k', forms: 'K k', name: 'K', sound: 'k, as in king', note: 'Rare in the Vulgate.', example: 'Kalendae', exampleSound: 'ka-len-deh', exampleGloss: 'the calends' },
        { id: 'l', glyph: 'L l', forms: 'L l', name: 'L', sound: 'l, as in love', example: 'lux', exampleSound: 'looks', exampleGloss: 'light' },
        { id: 'm', glyph: 'M m', forms: 'M m', name: 'M', sound: 'm, as in mother', example: 'mundus', exampleSound: 'moon-doos', exampleGloss: 'world' },
        { id: 'n', glyph: 'N n', forms: 'N n', name: 'N', sound: 'n, as in never', example: 'nomen', exampleSound: 'no-men', exampleGloss: 'name' },
        { id: 'o', glyph: 'O o', forms: 'O o', name: 'O', sound: 'o, as in or', example: 'omnis', exampleSound: 'om-nees', exampleGloss: 'every' },
        { id: 'p', glyph: 'P p', forms: 'P p', name: 'P', sound: 'p, as in paper', example: 'pater', exampleSound: 'pah-ter', exampleGloss: 'father' },
        { id: 'q', glyph: 'Q q', forms: 'Q q', name: 'Q', sound: 'kw, always with u', example: 'quia', exampleSound: 'kwee-ah', exampleGloss: 'because' },
        { id: 'r', glyph: 'R r', forms: 'R r', name: 'R', sound: 'a tapped r', example: 'rex', exampleSound: 'reks', exampleGloss: 'king' },
        { id: 's', glyph: 'S s', forms: 'S s', name: 'S', sound: 's, as in sun', note: 'It stays s between vowels.', example: 'spiritus', exampleSound: 'spee-ree-toos', exampleGloss: 'spirit' },
        { id: 't', glyph: 'T t', forms: 'T t', name: 'T', sound: 't, as in top', note: 'ti before a vowel is often ts, as in gratia. c before i, as in principium, is ch.', example: 'terra', exampleSound: 'ter-rah', exampleGloss: 'earth' },
        { id: 'u', glyph: 'U u', forms: 'U u', name: 'U', sound: 'oo, as in food', example: 'unus', exampleSound: 'oo-noos', exampleGloss: 'one' },
        { id: 'v', glyph: 'V v', forms: 'V v', name: 'V', sound: 'v, as in vine', example: 'Verbum', exampleSound: 'ver-boom', exampleGloss: 'word' },
        { id: 'x', glyph: 'X x', forms: 'X x', name: 'X', sound: 'ks, as in axe', example: 'pax', exampleSound: 'pahks', exampleGloss: 'peace' },
        { id: 'y', glyph: 'Y y', forms: 'Y y', name: 'Y', sound: 'ee, a Greek upsilon', example: 'hymnus', exampleSound: 'eem-noos', exampleGloss: 'a hymn' },
        { id: 'z', glyph: 'Z z', forms: 'Z z', name: 'Z', sound: 'dz, as in adze', example: 'zelus', exampleSound: 'dzeh-loos', exampleGloss: 'zeal' },
      ],
    },
    soundsLesson(readJohn),
    wordsLesson(readJohn),
    sentenceLesson(readJohn),
    verseLesson(readJohn),
    readingLesson(readJohn),
    ...johnSceneLessons,
    ...johnRestLessons,
    ...johnEndLessons,
    ...johnAfterNineLessons,
    ...lukeReaderLessons,
    ...latinLukeNextLessons,
    ...latinLukeMoreLessons,
    ...latinLukeMore2Lessons,
    ...latinLukeMore3Lessons,
    ...latinLukeMore4Lessons,
    ...latinLukeMore5Lessons,
    ...latinLukeMore6Lessons,
    ...latinActsLessons,
    ...latinActsMoreLessons,
    ...latinActsMore2Lessons,
    ...latinActsMore3Lessons,
    ...latinSyntaxLessons,
    ...latinExegesisLessons,
    ...latinCorpusLessons,
    ...latinResearchLessons,
    ...latinWorkbenchLessons,
    ...latinExpansionSyntaxLessons,
    ...latinExpansionExegesisLessons,
    ...latinExpansionCorpusLessons,
    ...latinExpansionResearchLessons,
    ...latinExpansionWorkbenchLessons,
  ],
}

function soundsLesson(href: string): CourseLesson {
  return {
    slug: 'sounds',
    title: 'The sounds English hides',
    aim: 'Hear the combinations that do not match the English spelling.',
    practices: ['ae and oe as eh', 'ti before a vowel as ts', 'gn as ny, and sc before e or i as sh'],
    passage: { reference: 'John 1', href },
    status: 'ready',
    notes: [
      {
        title: 'The sounds the spelling hides',
        body: 'ae and oe are both eh. ti before a vowel is often ts, unless s, t, or x stands in front, or the i itself is the stressed vowel. gn is ny. sc before e or i is sh. c before e, i, ae, or oe is ch, which is a different sound from that ts.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Say the darkness from John 1:5, then heaven from John 1:32. æ is eh. The c in cælo is ch, because æ follows.',
        lines: [
          { form: 'tenebræ', sound: 'TEH-neh-breh', gloss: 'the darkness', note: 'æ is eh. John 1:5.' },
          { form: 'de cælo', sound: 'deh CHEH-loh', gloss: 'from heaven', note: 'John 1:32. c before æ is ch.' },
          { form: 'cœlum', sound: 'CHEH-loom', gloss: 'heaven', note: 'oe is the same eh. A church spelling. This edition writes cælum.' },
        ],
      },
      {
        title: 'The words',
        body: 'The ts sound belongs to ti before a vowel, as in gratia and tertia. principio is not that sound. Its c comes before i, so the c is ch.',
        lines: [
          { form: 'gratia', sound: 'GRAH-tsee-ah', gloss: 'grace', note: 'ti before a vowel is ts. John 1:17.', href: '/lexicon/L0003' },
          { form: 'tertia', sound: 'TER-tsee-ah', gloss: 'third', note: 'die tertia, on the third day. John 2:1.' },
          { form: 'principio', sound: 'preen-CHEE-pee-oh', gloss: 'the beginning', note: 'c before i is ch, not ts.' },
        ],
      },
      {
        title: 'ny and sh',
        body: 'gn is one sound, ny. sc before e or i is sh. You will meet both in John.',
        lines: [
          { form: 'agnus', sound: 'AH-nyoos', gloss: 'lamb', note: 'gn is ny. John 1:29.' },
          { form: 'cognovit', sound: 'koh-NYOH-veet', gloss: 'knew', note: 'John 1:10.' },
          { form: 'discipuli', sound: 'dee-SHEE-poo-lee', gloss: 'disciples', note: 'sc before i is sh. John 1:35.' },
          { form: 'sciebat', sound: 'shee-EH-baht', gloss: 'knew', note: 'John 2:9.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Go back to the first words and say them with the new sounds in your ear. æ is eh. ti is ts. gn is ny. sc before i is sh.',
        lines: [
          { form: 'tenebræ', sound: 'TEH-neh-breh', gloss: 'the darkness' },
          { form: 'gratia', sound: 'GRAH-tsee-ah', gloss: 'grace' },
          { form: 'agnus', sound: 'AH-nyoos', gloss: 'lamb' },
          { form: 'discipuli', sound: 'dee-SHEE-poo-lee', gloss: 'disciples' },
        ],
      },
    ],
    checks: [
      { prompt: 'How do you say æ and oe?', answer: 'Both are eh. tenebræ is TEH-neh-breh. cœlum is CHEH-loom, and this edition writes heaven as cælum.' },
      { prompt: 'Why is gratia ts, while principio is ch?', answer: 'gratia has ti before a vowel, so ts: GRAH-tsee-ah. principio has c before i, so ch: preen-CHEE-pee-oh.' },
      { prompt: 'How do you say gn in agnus, and sc in discipuli?', answer: 'gn is ny: AH-nyoos. sc before i is sh: dee-SHEE-poo-lee.' },
    ],
  }
}

function wordsLesson(href: string): CourseLesson {
  return {
    slug: 'words',
    title: 'Words the Church still says',
    aim: 'Learn a short list you already meet in worship and in the Gospel of John.',
    practices: ['Deus, Verbum, spiritus, and pax', 'et, in, and non', 'The ending that marks a noun'],
    passage: { reference: 'John 1', href },
    status: 'ready',
    notes: [
      {
        title: 'Verbum and Deus',
        body: 'Verbum answers λόγος, and Deus answers θεός. Learn them as Latin words. The ending of a noun tells the job it has. vita is the subject form. vitam is the object form.',
      },
    ],
    steps: [
      {
        title: 'Hear the words',
        body: 'Say the four nouns you already meet in worship. Verbum is the Word of John 1:1. spiritus meets you later in the Gospel. pax is the peace the Church still sings.',
        lines: [
          { form: 'Deus', sound: 'DEH-oos', gloss: 'God', href: '/lexicon/L0020' },
          { form: 'Verbum', sound: 'VER-boom', gloss: 'the Word', href: '/lexicon/L0001' },
          { form: 'spiritus', sound: 'SPEE-ree-toos', gloss: 'Spirit', href: '/lexicon/L0015' },
          { form: 'pax', sound: 'pahks', gloss: 'peace', href: '/lexicon/L0035' },
        ],
      },
      {
        title: 'Three small words',
        body: 'et joins. in puts the next noun in the form that means place where. non denies.',
        lines: [
          { form: 'et', sound: 'et', gloss: 'and' },
          { form: 'in', sound: 'in', gloss: 'in' },
          { form: 'non', sound: 'non', gloss: 'not' },
        ],
      },
      {
        title: 'The ending',
        body: 'The ending tells the job. vita is life as the subject. vitam is life as the object. The word is the same. Only the ending changed. You meet vita in John 1:4.',
        lines: [
          { form: 'vita', sound: 'VEE-tah', gloss: 'life', note: 'Subject form. John 1:4, In ipso vita erat.' },
          { form: 'vitam', sound: 'VEE-tahm', gloss: 'life', note: 'Object form. The ending -am marks it.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Say the four nouns once more, then the two forms of vita.',
        lines: [
          { form: 'Deus', sound: 'DEH-oos', gloss: 'God' },
          { form: 'Verbum', sound: 'VER-boom', gloss: 'the Word' },
          { form: 'vita', sound: 'VEE-tah', gloss: 'life, subject' },
          { form: 'vitam', sound: 'VEE-tahm', gloss: 'life, object' },
        ],
      },
    ],
    checks: [
      { prompt: 'What does Verbum mean, and which Greek word does it answer?', answer: 'The Word. It answers λόγος. Deus answers θεός.' },
      { prompt: 'Which form is the object, vita or vitam?', answer: 'vitam. The ending -am marks the object. vita is the subject form.' },
      { prompt: 'What do et, in, and non mean?', answer: 'and, in, and not.' },
    ],
  }
}

function sentenceLesson(href: string): CourseLesson {
  return {
    slug: 'sentence',
    title: 'A noun and its ending',
    aim: 'See how an ending, not word order, shows what a noun is doing.',
    practices: ['Nominative and accusative in the first declension', 'erat as was', 'Why Verbum can be the subject'],
    passage: { reference: 'John 1:1', href },
    status: 'ready',
    notes: [
      {
        title: 'The ending, not the place in line',
        body: 'In the first declension, -a is the nominative, the subject form, and -am is the accusative, the object form. A neuter noun like Verbum uses -um for both. erat still needs a subject. apud takes the accusative, so Deum is the object of apud.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Say John 1:1 once before you take the endings apart. erat means was. It is the past of sum, and it names a state.',
        lines: [
          {
            form: 'In principio erat Verbum, et Verbum erat apud Deum, et Deus erat Verbum.',
            sound: 'in preen-CHEE-pee-oh EH-rat VER-boom, et VER-boom EH-rat AH-pood DEH-oom, et DEH-oos EH-rat VER-boom',
            gloss: 'In the beginning was the Word, and the Word was with God, and the Word was God.',
          },
        ],
      },
      {
        title: 'The words',
        body: 'principio is ablative after in: in the beginning. The c is ch. apud Deum is with God, and apud takes the accusative, so the form is Deum, not Deus.',
        lines: [
          { form: 'erat', sound: 'EH-rat', gloss: 'was', note: 'Past of sum. A state.' },
          { form: 'principio', sound: 'preen-CHEE-pee-oh', gloss: 'the beginning', note: 'Ablative after in. c before i is ch.' },
          { form: 'apud Deum', sound: 'AH-pood DEH-oom', gloss: 'with God', note: 'apud takes the accusative.', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'Subject and object',
        body: 'vita ends in -a, the nominative. vitam ends in -am, the accusative. Verbum can be the subject even though it ends in -um, because the neuter subject form and the object form look the same, and erat needs a subject. Deum is not that subject. It is the object of apud.',
        lines: [
          { form: 'vita', sound: 'VEE-tah', gloss: 'life', note: 'Nominative. Subject form.' },
          { form: 'vitam', sound: 'VEE-tahm', gloss: 'life', note: 'Accusative. Object form.' },
          { form: 'Verbum', sound: 'VER-boom', gloss: 'the Word', note: 'Neuter. The -um form can be the subject.', href: '/lexicon/L0001' },
          { form: 'Deum', sound: 'DEH-oom', gloss: 'God', note: 'Accusative. Object of apud, not the subject of erat.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'In Deus erat Verbum both nouns are nominative. Latin has no article. The verse has already said the Word was, and this clause says what the Word was.',
        lines: [
          {
            form: 'In principio erat Verbum, et Verbum erat apud Deum, et Deus erat Verbum.',
            sound: 'in preen-CHEE-pee-oh EH-rat VER-boom, et VER-boom EH-rat AH-pood DEH-oom, et DEH-oos EH-rat VER-boom',
            gloss: 'In the beginning was the Word, and the Word was with God, and the Word was God.',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'Which ending marks the object in the first declension?', answer: '-am, as in vitam. vita, with -a, is the subject form.' },
      { prompt: 'Why is Deum not the subject of erat?', answer: 'Deum is the object of apud. apud takes the accusative.' },
      { prompt: 'Why can Verbum be the subject when it ends in -um?', answer: 'The neuter subject form and the object form look the same. erat needs a subject, and Verbum is that subject.' },
    ],
  }
}

function verseLesson(href: string): CourseLesson {
  return {
    slug: 'verse',
    title: 'John 1:1 in the Vulgate',
    aim: 'Read one verse of the Clementine text word by word.',
    practices: ['Each word in order', 'principio with a soft c', 'A gloss you can check against the English'],
    passage: { reference: 'John 1:1', href },
    status: 'ready',
    notes: [
      {
        title: 'Three clauses',
        body: 'John 1:1 is three clauses joined by et. Verbum answers λόγος, and Deus answers θεός. From here, stay with the Latin. The c in principio is ch, not ts.',
      },
    ],
    steps: [
      {
        title: 'In the beginning was the Word',
        body: 'Say the clause, then the words. in takes principio, the beginning as the place in. erat is was. Verbum is the subject.',
        lines: [
          { form: 'In', sound: 'in', gloss: 'in' },
          { form: 'principio', sound: 'preen-CHEE-pee-oh', gloss: 'the beginning', note: 'c before i is ch, not ts.' },
          { form: 'erat', sound: 'EH-rat', gloss: 'was' },
          { form: 'Verbum', sound: 'VER-boom', gloss: 'the Word', href: '/lexicon/L0001' },
        ],
      },
      {
        title: 'And the Word was with God',
        body: 'apud means with, in the presence of, and it takes Deum. Verbum is still the subject.',
        lines: [
          { form: 'et', sound: 'et', gloss: 'and' },
          { form: 'Verbum', sound: 'VER-boom', gloss: 'the Word' },
          { form: 'erat', sound: 'EH-rat', gloss: 'was' },
          { form: 'apud', sound: 'AH-pood', gloss: 'with' },
          { form: 'Deum', sound: 'DEH-oom', gloss: 'God', note: 'Accusative after apud.', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'And the Word was God',
        body: 'Both Deus and Verbum are nominative. The clause says what the Word was. Latin has no article to mark the subject. The verse has already named the Word as the one who was.',
        lines: [
          { form: 'et', sound: 'et', gloss: 'and' },
          { form: 'Deus', sound: 'DEH-oos', gloss: 'God', href: '/lexicon/L0020' },
          { form: 'erat', sound: 'EH-rat', gloss: 'was' },
          { form: 'Verbum', sound: 'VER-boom', gloss: 'the Word', note: 'The subject the verse has already named.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Read the whole verse aloud, then check it against the English.',
        lines: [
          {
            form: 'In principio erat Verbum, et Verbum erat apud Deum, et Deus erat Verbum.',
            sound: 'in preen-CHEE-pee-oh EH-rat VER-boom, et VER-boom EH-rat AH-pood DEH-oom, et DEH-oos EH-rat VER-boom',
            gloss: 'In the beginning was the Word, and the Word was with God, and the Word was God.',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'How do you say principio?', answer: 'preen-CHEE-pee-oh. The c before i is ch, not ts.' },
      { prompt: 'What does apud Deum mean?', answer: 'With God. apud takes the accusative, Deum.' },
      { prompt: 'Give the whole verse in English.', answer: 'In the beginning was the Word, and the Word was with God, and the Word was God.' },
    ],
  }
}

function readingLesson(href: string): CourseLesson {
  return {
    slug: 'reading',
    title: 'Read a chapter of the Vulgate',
    aim: 'Move from the course into the Bible reader with the Clementine text.',
    practices: ['Open John 1 in the Vulgate', 'Keep the ecclesiastical sounds as you read', 'Compare a line with the English'],
    passage: { reference: 'John 1', href },
    status: 'ready',
    notes: [
      {
        title: 'The gate of this stage',
        body: 'Read John 1:1 in the Vulgate aloud. Then open the reader and go on into the chapter. Latin has no Strong’s numbers. Verbum is L0001 in this lexicon, and Deus is L0020. Unknown words are the work.',
      },
    ],
    steps: [
      {
        title: 'Hear the line',
        body: 'Say verse 1 aloud before you open the reader. Keep the sounds from the earlier lessons.',
        lines: [
          { form: 'In principio erat Verbum', sound: 'in preen-CHEE-pee-oh EH-rat VER-boom', gloss: 'In the beginning was the Word', href: '/lexicon/L0001' },
        ],
      },
      {
        title: 'The words',
        body: 'These words carry you into verse 2. Hoc points back to Verbum. The h is only a light breath.',
        lines: [
          { form: 'Hoc', sound: 'ohk', gloss: 'this' },
          { form: 'erat', sound: 'EH-rat', gloss: 'was' },
          { form: 'principio', sound: 'preen-CHEE-pee-oh', gloss: 'the beginning' },
          { form: 'apud Deum', sound: 'AH-pood DEH-oom', gloss: 'with God', href: '/lexicon/L0020' },
        ],
      },
      {
        title: 'Open the chapter',
        body: 'Open John 1 in the reader and read verse 1 aloud. Then read verse 2 and compare it with the English. The scenes after this lesson take the chapter from there.',
        lines: [
          { form: 'Hoc erat in principio apud Deum.', sound: 'ohk EH-rat in preen-CHEE-pee-oh AH-pood DEH-oom', gloss: 'This was in the beginning with God.' },
        ],
      },
      {
        title: 'Say it again',
        body: 'Return to verse 1 and read the whole line aloud. That reading is the gate of this stage.',
        lines: [
          {
            form: 'In principio erat Verbum, et Verbum erat apud Deum, et Deus erat Verbum.',
            sound: 'in preen-CHEE-pee-oh EH-rat VER-boom, et VER-boom EH-rat AH-pood DEH-oom, et DEH-oos EH-rat VER-boom',
            gloss: 'In the beginning was the Word, and the Word was with God, and the Word was God.',
          },
        ],
      },
    ],
    checks: [
      { prompt: 'What is the gate of this stage?', answer: 'Read John 1:1 in the Vulgate aloud.' },
      { prompt: 'What is the Latin of the next verse?', answer: 'Hoc erat in principio apud Deum.' },
      { prompt: 'Where do Verbum and Deus sit in this lexicon?', answer: 'Verbum is L0001. Deus is L0020. Latin has no Strong’s numbers.' },
    ],
  }
}
